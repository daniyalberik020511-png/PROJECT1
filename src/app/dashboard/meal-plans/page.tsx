import Link from "next/link";
import { requirePatient } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const STATUS_LABEL: Record<string, string> = {
  GENERATING: "Generating",
  ACTIVE: "Active",
  REVIEWED: "Reviewed by dietitian",
  ARCHIVED: "Archived",
};

export default async function MealPlansPage() {
  const { patient } = await requirePatient();

  const plans = await prisma.mealPlan.findMany({
    where: { patientId: patient.id },
    orderBy: { weekStartDate: "desc" },
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Meal plans</h1>
          <p className="text-muted-foreground">Your AI-generated weekly nutrition plans.</p>
        </div>
        <Button render={<Link href="/dashboard/generate" />}>
          <Sparkles data-icon="inline-start" />
          New plan
        </Button>
      </div>

      {plans.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No meal plans yet</CardTitle>
            <CardDescription>
              Generate your first AI-personalized 7-day plan to get started.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {plans.map((plan) => (
            <Link key={plan.id} href={`/dashboard/meal-plans/${plan.id}`}>
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-base">
                      Week of{" "}
                      {plan.weekStartDate.toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </CardTitle>
                    <CardDescription>
                      {plan.totalCalories ? `${plan.totalCalories} kcal/day avg` : "Generating…"}
                    </CardDescription>
                  </div>
                  <Badge variant={plan.status === "GENERATING" ? "secondary" : "default"}>
                    {STATUS_LABEL[plan.status]}
                  </Badge>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
