import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { anthropic, CLAUDE_MODEL } from "@/lib/anthropic";
import { mealPlanGenerationSchema } from "@/lib/validation/meal-plan";

const SYSTEM_PROMPT = `You are a certified clinical dietitian AI assistant. Create a 7-day personalized medical nutrition therapy meal plan. You must:
- Follow evidence-based dietary guidelines for the patient's conditions
- Avoid all listed allergens strictly
- Account for drug-nutrient interactions from their medications
- Target the nutritional goals appropriate for their health conditions
- Provide practical, culturally accessible meals
- Include prep time and simple cooking instructions per meal
- Flag any concerning lab values that should be monitored

Respond with ONLY valid JSON, no markdown, no code fences, no explanation outside the JSON. Use this exact shape:
{
  "days": [
    {
      "dayNumber": 1, "dayName": "Monday",
      "breakfast": {"name": string, "calories": number, "proteinG": number, "carbsG": number, "fatG": number, "recipe": string, "prepTimeMin": number},
      "morningSnack": <meal object or null>,
      "lunch": <meal object>,
      "afternoonSnack": <meal object or null>,
      "dinner": <meal object>,
      "totalCalories": number, "totalProteinG": number, "totalCarbsG": number, "totalFatG": number,
      "waterLiters": number, "notes": string or null
    }
    // ... 7 entries, dayNumber 1-7, Monday through Sunday
  ],
  "groceryList": [{"name": string, "quantity": string, "category": "vegetables"|"fruits"|"proteins"|"dairy"|"grains"|"pantry"|"other", "estimatedPrice": number or null}],
  "nutritionSummary": {"totalCalories": number, "totalProteinG": number, "totalCarbsG": number, "totalFatG": number},
  "importantNotes": string
}
totalCalories/proteinG/carbsG/fatG on a day must be the sum of that day's meals. nutritionSummary totals are the weekly average per day.`;

function calculateAge(dateOfBirth: Date): number {
  const diff = Date.now() - dateOfBirth.getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

function estimateCalorieTarget(params: {
  gender: string | null;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
}): number {
  const { gender, age, heightCm, weightKg } = params;
  if (!age || !heightCm || !weightKg) return 2000;
  const bmr =
    gender === "MALE"
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  return Math.round((bmr * 1.375) / 10) * 10;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "PATIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
    include: {
      medications: { where: { isActive: true } },
      labResults: { orderBy: { testDate: "desc" }, take: 1 },
    },
  });
  if (!patient) {
    return NextResponse.json({ error: "Patient profile not found" }, { status: 404 });
  }
  if (!patient.dateOfBirth || !patient.heightCm || !patient.weightKg || !patient.gender) {
    return NextResponse.json(
      { error: "Please complete your health profile before generating a plan." },
      { status: 400 },
    );
  }

  const subscription = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });
  if (!subscription || subscription.plan === "FREE") {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const plansThisMonth = await prisma.mealPlan.count({
      where: { patientId: patient.id, createdAt: { gte: monthStart } },
    });
    if (plansThisMonth >= 1) {
      return NextResponse.json(
        { error: "Free plan includes 1 AI meal plan per month. Upgrade for unlimited plans." },
        { status: 403 },
      );
    }
  }

  const body = await request.json().catch(() => ({}));
  const weekStartDate: Date = body.weekStartDate ? new Date(body.weekStartDate) : new Date();

  const age = calculateAge(patient.dateOfBirth);
  const caloricTarget = estimateCalorieTarget({
    gender: patient.gender,
    age,
    heightCm: patient.heightCm,
    weightKg: patient.weightKg,
  });
  const latestLab = patient.labResults[0];

  const userPrompt = `Patient profile:
- Age: ${age}, Gender: ${patient.gender}, Height: ${patient.heightCm}cm, Weight: ${patient.weightKg}kg
- Conditions: ${patient.conditions.join(", ") || "none reported"}
- Allergies: ${patient.allergies.join(", ") || "none reported"}
- Diet preferences: ${patient.dietPreferences.join(", ") || "none"}
- Estimated daily caloric target: ${caloricTarget} kcal
- Active medications: ${patient.medications.map((m) => `${m.name} (${m.dosage}, ${m.frequency})`).join("; ") || "none"}
- Latest lab values: ${
    latestLab
      ? JSON.stringify({
          glucose: latestLab.glucose,
          hba1c: latestLab.hba1c,
          cholesterolTotal: latestLab.cholesterolTotal,
          cholesterolLDL: latestLab.cholesterolLDL,
          cholesterolHDL: latestLab.cholesterolHDL,
          triglycerides: latestLab.triglycerides,
        })
      : "none uploaded"
  }
- Week start date: ${weekStartDate.toISOString().slice(0, 10)} (Monday)

Generate the 7-day plan now.`;

  const mealPlan = await prisma.mealPlan.create({
    data: { patientId: patient.id, weekStartDate, status: "GENERATING" },
  });

  let message;
  try {
    message = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });
  } catch (error) {
    console.error("Claude meal plan generation failed", error);
    await prisma.mealPlan.delete({ where: { id: mealPlan.id } });
    return NextResponse.json({ error: "AI generation failed. Please try again." }, { status: 502 });
  }

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    await prisma.mealPlan.delete({ where: { id: mealPlan.id } });
    return NextResponse.json({ error: "AI returned no plan" }, { status: 502 });
  }

  let parsed;
  try {
    parsed = mealPlanGenerationSchema.parse(JSON.parse(textBlock.text));
  } catch (error) {
    console.error("Failed to parse Claude meal plan", error, textBlock.text.slice(0, 2000));
    await prisma.mealPlan.delete({ where: { id: mealPlan.id } });
    return NextResponse.json({ error: "Couldn't parse the generated plan" }, { status: 502 });
  }

  const updated = await prisma.mealPlan.update({
    where: { id: mealPlan.id },
    data: {
      status: "ACTIVE",
      aiPromptUsed: userPrompt,
      totalCalories: Math.round(parsed.nutritionSummary.totalCalories),
      totalProteinG: parsed.nutritionSummary.totalProteinG,
      totalCarbsG: parsed.nutritionSummary.totalCarbsG,
      totalFatG: parsed.nutritionSummary.totalFatG,
      aiImportantNotes: parsed.importantNotes,
      days: {
        create: parsed.days.map((day) => ({
          dayNumber: day.dayNumber,
          dayName: day.dayName,
          breakfast: day.breakfast,
          morningSnack: day.morningSnack ?? undefined,
          lunch: day.lunch,
          afternoonSnack: day.afternoonSnack ?? undefined,
          dinner: day.dinner,
          totalCalories: Math.round(day.totalCalories),
          totalProteinG: day.totalProteinG,
          totalCarbsG: day.totalCarbsG,
          totalFatG: day.totalFatG,
          waterLiters: day.waterLiters,
          notes: day.notes ?? undefined,
        })),
      },
      groceryList: {
        create: parsed.groceryList.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          category: item.category,
          estimatedPrice: item.estimatedPrice ?? undefined,
        })),
      },
    },
  });

  return NextResponse.json(updated);
}
