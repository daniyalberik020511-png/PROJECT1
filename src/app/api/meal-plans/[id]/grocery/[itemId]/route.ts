import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; itemId: string }> },
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "PATIENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, itemId } = await params;
  const patient = await prisma.patient.findUnique({ where: { userId: session.user.id } });
  if (!patient) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const plan = await prisma.mealPlan.findUnique({ where: { id } });
  if (!plan || plan.patientId !== patient.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const item = await prisma.groceryItem.update({
    where: { id: itemId, mealPlanId: id },
    data: { isChecked: Boolean(body.isChecked) },
  });

  return NextResponse.json(item);
}
