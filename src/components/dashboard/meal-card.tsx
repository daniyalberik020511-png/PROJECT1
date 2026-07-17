import { Clock, Flame } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Meal } from "@/lib/validation/meal-plan";

export function MealCard({ label, meal }: { label: string; meal: Meal }) {
  return (
    <Card>
      <CardHeader>
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <CardTitle className="text-base">{meal.name}</CardTitle>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Flame className="size-3.5" />
            {Math.round(meal.calories)} kcal
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" />
            {meal.prepTimeMin} min
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex gap-3 text-xs">
          <span className="rounded-md bg-muted px-2 py-1">P {Math.round(meal.proteinG)}g</span>
          <span className="rounded-md bg-muted px-2 py-1">C {Math.round(meal.carbsG)}g</span>
          <span className="rounded-md bg-muted px-2 py-1">F {Math.round(meal.fatG)}g</span>
        </div>
        <p className="text-sm text-muted-foreground">{meal.recipe}</p>
      </CardContent>
    </Card>
  );
}
