import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePatient } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { GroceryList } from "@/components/dashboard/grocery-list";

export default async function GroceryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { patient } = await requirePatient();

  const plan = await prisma.mealPlan.findUnique({
    where: { id },
    include: { groceryList: true },
  });

  if (!plan || plan.patientId !== patient.id) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" render={<Link href={`/dashboard/meal-plans/${plan.id}`} />}>
          <ArrowLeft data-icon="inline-start" />
          Back to plan
        </Button>
        <h1 className="mt-2 text-2xl font-semibold">Grocery list</h1>
        <p className="text-muted-foreground">
          Everything you need for the week of{" "}
          {plan.weekStartDate.toLocaleDateString(undefined, { month: "long", day: "numeric" })}.
        </p>
      </div>
      <GroceryList planId={plan.id} items={plan.groceryList} />
    </div>
  );
}
