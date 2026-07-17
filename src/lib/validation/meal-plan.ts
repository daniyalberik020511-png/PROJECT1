import { z } from "zod";

const mealSchema = z.object({
  name: z.string(),
  calories: z.number(),
  proteinG: z.number(),
  carbsG: z.number(),
  fatG: z.number(),
  recipe: z.string(),
  prepTimeMin: z.number(),
});

const mealDaySchema = z.object({
  dayNumber: z.number().min(1).max(7),
  dayName: z.string(),
  breakfast: mealSchema,
  morningSnack: mealSchema.nullable().optional(),
  lunch: mealSchema,
  afternoonSnack: mealSchema.nullable().optional(),
  dinner: mealSchema,
  totalCalories: z.number(),
  totalProteinG: z.number(),
  totalCarbsG: z.number(),
  totalFatG: z.number(),
  waterLiters: z.number().default(2.0),
  notes: z.string().nullable().optional(),
});

const groceryItemSchema = z.object({
  name: z.string(),
  quantity: z.string(),
  category: z.string(),
  estimatedPrice: z.number().nullable().optional(),
});

export const mealPlanGenerationSchema = z.object({
  days: z.array(mealDaySchema).length(7),
  groceryList: z.array(groceryItemSchema),
  nutritionSummary: z.object({
    totalCalories: z.number(),
    totalProteinG: z.number(),
    totalCarbsG: z.number(),
    totalFatG: z.number(),
  }),
  importantNotes: z.string(),
});

export type MealPlanGeneration = z.infer<typeof mealPlanGenerationSchema>;
export type Meal = z.infer<typeof mealSchema>;
