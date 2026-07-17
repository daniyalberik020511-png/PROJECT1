"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MealCard } from "@/components/dashboard/meal-card";
import { Droplets } from "lucide-react";
import type { Meal } from "@/lib/validation/meal-plan";

type Day = {
  id: string;
  dayNumber: number;
  dayName: string;
  breakfast: Meal;
  morningSnack: Meal | null;
  lunch: Meal;
  afternoonSnack: Meal | null;
  dinner: Meal;
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  waterLiters: number;
  notes: string | null;
};

export function MealPlanDays({ days }: { days: Day[] }) {
  const sorted = [...days].sort((a, b) => a.dayNumber - b.dayNumber);

  return (
    <Tabs defaultValue={String(sorted[0]?.dayNumber ?? 1)}>
      <TabsList className="mb-4 h-auto flex-wrap gap-1">
        {sorted.map((day) => (
          <TabsTrigger key={day.id} value={String(day.dayNumber)}>
            {day.dayName}
          </TabsTrigger>
        ))}
      </TabsList>
      {sorted.map((day) => (
        <TabsContent key={day.id} value={String(day.dayNumber)} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span>{Math.round(day.totalCalories)} kcal</span>
            <span>P {Math.round(day.totalProteinG)}g</span>
            <span>C {Math.round(day.totalCarbsG)}g</span>
            <span>F {Math.round(day.totalFatG)}g</span>
            <span className="flex items-center gap-1">
              <Droplets className="size-3.5" />
              {day.waterLiters}L water
            </span>
          </div>
          {day.notes && (
            <p className="rounded-lg bg-warning/10 px-3 py-2 text-sm text-foreground">
              {day.notes}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MealCard label="Breakfast" meal={day.breakfast} />
            {day.morningSnack && <MealCard label="Morning snack" meal={day.morningSnack} />}
            <MealCard label="Lunch" meal={day.lunch} />
            {day.afternoonSnack && <MealCard label="Afternoon snack" meal={day.afternoonSnack} />}
            <MealCard label="Dinner" meal={day.dinner} />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
