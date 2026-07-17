"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CONDITIONS, DIET_PREFERENCES } from "@/lib/health-options";
import { patientProfileSchema, type PatientProfileInput } from "@/lib/validation/patient";

type ProfileFormProps = {
  defaultValues: Partial<PatientProfileInput>;
};

const GENDER_LABELS: Record<string, string> = {
  FEMALE: "Female",
  MALE: "Male",
  OTHER: "Other",
};

export function ProfileForm({ defaultValues }: ProfileFormProps) {
  const router = useRouter();
  const [allergyInput, setAllergyInput] = useState("");
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PatientProfileInput>({
    resolver: zodResolver(patientProfileSchema),
    defaultValues: {
      dateOfBirth: defaultValues.dateOfBirth ?? "",
      gender: defaultValues.gender,
      heightCm: defaultValues.heightCm,
      weightKg: defaultValues.weightKg,
      conditions: defaultValues.conditions ?? [],
      allergies: defaultValues.allergies ?? [],
      dietPreferences: defaultValues.dietPreferences ?? [],
    },
  });

  const allergies = watch("allergies") ?? [];
  const conditions = watch("conditions") ?? [];
  const dietPreferences = watch("dietPreferences") ?? [];

  function addAllergy() {
    const value = allergyInput.trim();
    if (value && !allergies.includes(value)) {
      setValue("allergies", [...allergies, value]);
    }
    setAllergyInput("");
  }

  function toggle(list: string[], value: string) {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  async function onSubmit(data: PatientProfileInput) {
    const res = await fetch("/api/patient/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      toast.error("Couldn't save your profile. Please try again.");
      return;
    }
    toast.success("Health profile saved");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Basic information</CardTitle>
          <CardDescription>Used to calculate your nutritional targets.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dateOfBirth">Date of birth</Label>
            <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
            {errors.dateOfBirth && (
              <p className="text-xs text-destructive">{errors.dateOfBirth.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Gender</Label>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select gender">
                      {(value: string) => GENDER_LABELS[value] ?? "Select gender"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.gender && (
              <p className="text-xs text-destructive">{errors.gender.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="heightCm">Height (cm)</Label>
            <Input
              id="heightCm"
              type="number"
              step="0.1"
              {...register("heightCm", { valueAsNumber: true })}
            />
            {errors.heightCm && (
              <p className="text-xs text-destructive">{errors.heightCm.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="weightKg">Weight (kg)</Label>
            <Input
              id="weightKg"
              type="number"
              step="0.1"
              {...register("weightKg", { valueAsNumber: true })}
            />
            {errors.weightKg && (
              <p className="text-xs text-destructive">{errors.weightKg.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Health conditions</CardTitle>
          <CardDescription>
            Every AI meal plan is built around evidence-based guidelines for these conditions.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CONDITIONS.map((c) => (
            <label key={c.value} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={conditions.includes(c.value)}
                onCheckedChange={() => setValue("conditions", toggle(conditions, c.value))}
              />
              {c.label}
            </label>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Allergies</CardTitle>
          <CardDescription>We will strictly avoid these in every plan.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex gap-2">
            <Input
              value={allergyInput}
              onChange={(e) => setAllergyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addAllergy();
                }
              }}
              placeholder="e.g. peanuts — press Enter to add"
            />
            <Button type="button" variant="outline" onClick={addAllergy}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allergies.map((a) => (
              <Badge key={a} variant="secondary" className="gap-1">
                {a}
                <button
                  type="button"
                  onClick={() => setValue("allergies", allergies.filter((x) => x !== a))}
                  aria-label={`Remove ${a}`}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Diet preferences</CardTitle>
          <CardDescription>Optional dietary patterns to follow.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DIET_PREFERENCES.map((d) => (
            <label key={d.value} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={dietPreferences.includes(d.value)}
                onCheckedChange={() =>
                  setValue("dietPreferences", toggle(dietPreferences, d.value))
                }
              />
              {d.label}
            </label>
          ))}
        </CardContent>
      </Card>

      <Button type="submit" size="lg" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Saving..." : "Save health profile"}
      </Button>
    </form>
  );
}
