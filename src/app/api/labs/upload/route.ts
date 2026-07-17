import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic, CLAUDE_MODEL } from "@/lib/anthropic";
import { labExtractionSchema } from "@/lib/validation/lab";

const SUPPORTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

const SYSTEM_PROMPT = `You are a clinical lab report OCR and analysis assistant. You will be shown an image or PDF of a blood test / lab report.

Extract every value you can find for these fields (use null if not present in the report): glucose (mg/dL), hba1c (%), cholesterolTotal (mg/dL), cholesterolLDL (mg/dL), cholesterolHDL (mg/dL), triglycerides (mg/dL), creatinine (mg/dL), hemoglobin (g/dL), ferritin (ng/mL), vitaminD (ng/mL), vitaminB12 (pg/mL), tsh (mIU/L), insulin (uIU/mL).

Also extract the test/collection date if visible (ISO 8601 "YYYY-MM-DD", or null).

Then write a short plain-language "analysis" paragraph (3-5 sentences) explaining what the values mean for a layperson, noting anything outside typical reference ranges. Do not give medical advice or a diagnosis — only describe the numbers.

Respond with ONLY valid JSON matching this exact shape, no markdown, no code fences:
{"glucose": number|null, "hba1c": number|null, "cholesterolTotal": number|null, "cholesterolLDL": number|null, "cholesterolHDL": number|null, "triglycerides": number|null, "creatinine": number|null, "hemoglobin": number|null, "ferritin": number|null, "vitaminD": number|null, "vitaminB12": number|null, "tsh": number|null, "insulin": number|null, "testDate": string|null, "analysis": string}`;

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "PATIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
  });
  if (!patient) {
    return NextResponse.json({ error: "Patient profile not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");

  const isPdf = file.type === "application/pdf";
  const isImage = SUPPORTED_IMAGE_TYPES.includes(file.type);
  if (!isPdf && !isImage) {
    return NextResponse.json(
      { error: "Unsupported file type. Upload a PDF or an image (PNG, JPG, WEBP)." },
      { status: 400 },
    );
  }

  const documentBlock = isPdf
    ? {
        type: "document" as const,
        source: { type: "base64" as const, media_type: "application/pdf" as const, data: base64 },
      }
    : {
        type: "image" as const,
        source: {
          type: "base64" as const,
          media_type: file.type as "image/png" | "image/jpeg" | "image/webp" | "image/gif",
          data: base64,
        },
      };

  let message;
  try {
    message = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [documentBlock, { type: "text", text: "Extract the lab values from this report." }],
        },
      ],
    });
  } catch (error) {
    console.error("Claude lab extraction failed", error);
    return NextResponse.json(
      { error: "AI analysis failed. Please try again." },
      { status: 502 },
    );
  }

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    return NextResponse.json({ error: "AI returned no analysis" }, { status: 502 });
  }

  let parsed;
  try {
    parsed = labExtractionSchema.parse(JSON.parse(textBlock.text));
  } catch (error) {
    console.error("Failed to parse Claude lab extraction", error, textBlock.text);
    return NextResponse.json({ error: "Couldn't parse lab values from the report" }, { status: 502 });
  }

  const labResult = await prisma.labResult.create({
    data: {
      patientId: patient.id,
      testDate: parsed.testDate ? new Date(parsed.testDate) : new Date(),
      glucose: parsed.glucose ?? undefined,
      hba1c: parsed.hba1c ?? undefined,
      cholesterolTotal: parsed.cholesterolTotal ?? undefined,
      cholesterolLDL: parsed.cholesterolLDL ?? undefined,
      cholesterolHDL: parsed.cholesterolHDL ?? undefined,
      triglycerides: parsed.triglycerides ?? undefined,
      creatinine: parsed.creatinine ?? undefined,
      hemoglobin: parsed.hemoglobin ?? undefined,
      ferritin: parsed.ferritin ?? undefined,
      vitaminD: parsed.vitaminD ?? undefined,
      vitaminB12: parsed.vitaminB12 ?? undefined,
      tsh: parsed.tsh ?? undefined,
      insulin: parsed.insulin ?? undefined,
      aiAnalysis: parsed.analysis,
    },
  });

  return NextResponse.json(labResult);
}
