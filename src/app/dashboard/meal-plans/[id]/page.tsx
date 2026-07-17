import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePatient } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NutritionChart } from "@/components/dashboard/nutrition-chart";
import { MealPlanDays } from "@/components/dashboard/meal-plan-days";
import { ShoppingCart, AlertTriangle } from "lucide-react";
import type { Meal } from "@/lib/validation/meal-plan";

export default async function MealPlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { patient } = await requirePatient();

  const plan = await prisma.mealPlan.findUnique({
    where: { id },
    include: { days: true },
  });

  if (!plan || plan.patientId !== patient.id) notFound();

  if (plan.status === "GENERATING") {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Your plan is being generated…</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This can take up to a minute. Refresh this page shortly.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const days = plan.days.map((d) => ({
    id: d.id,
    dayNumber: d.dayNumber,
    dayName: d.dayName,
    breakfast: d.breakfast as unknown as Meal,
    morningSnack: (d.morningSnack as unknown as Meal) ?? null,
    lunch: d.lunch as unknown as Meal,
    afternoonSnack: (d.afternoonSnack as unknown as Meal) ?? null,
    dinner: d.dinner as unknown as Meal,
    totalCalories: d.totalCalories,
    totalProteinG: d.totalProteinG,
    totalCarbsG: d.totalCarbsG,
    totalFatG: d.totalFatG,
    waterLiters: d.waterLiters,
    notes: d.notes,
  }));

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            Week of{" "}
            {plan.weekStartDate.toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </h1>
          <div className="mt-1 flex items-center gap-2">
            <Badge>{plan.status === "REVIEWED" ? "Reviewed by dietitian" : "Active"}</Badge>
            {plan.totalCalories && (
              <span className="text-sm text-muted-foreground">
                ~{plan.totalCalories} kcal/day avg
              </span>
            )}
          </div>
        </div>
        <Button variant="outline" render={<Link href={`/dashboard/meal-plans/${plan.id}/grocery`} />}>
          <ShoppingCart data-icon="inline-start" />
          Grocery list
        </Button>
      </div>

      <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
        FoodMed AI provides nutritional guidance based on your health data. This is not a
        substitute for professional medical advice. Always consult your physician before making
        significant dietary changes, especially if you have serious health conditions or are on
        medications.
      </p>

      {plan.aiImportantNotes && (
        <Card className="border-warning/40 bg-warning/10">
          <CardHeader className="flex flex-row items-center gap-2">
            <AlertTriangle className="size-4 text-warning" />
            <CardTitle className="text-base">Important notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{plan.aiImportantNotes}</p>
          </CardContent>
        </Card>
      )}

      {plan.dietitianReview && (
        <Card className="border-secondary/40 bg-secondary/10">
          <CardHeader>
            <CardTitle className="text-base">Dietitian review</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{plan.dietitianReview}</p>
          </CardContent>
        </Card>
      )}

      <NutritionChart days={days} />
      <MealPlanDays days={days} />
    </div>
  );
}
