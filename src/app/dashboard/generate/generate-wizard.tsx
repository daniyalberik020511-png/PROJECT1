"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Sparkles, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type PatientSummary = {
  conditions: string[];
  allergies: string[];
  dietPreferences: string[];
  hasMedications: boolean;
  hasLabResults: boolean;
};

export function GenerateWizard({ patient }: { patient: PatientSummary }) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerate() {
    setIsGenerating(true);
    try {
      const monday = new Date();
      const day = monday.getDay();
      const diff = monday.getDate() - day + (day === 0 ? -6 : 1);
      monday.setDate(diff);

      const res = await fetch("/api/meal-plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekStartDate: monday.toISOString() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Generation failed");
        return;
      }
      toast.success("Your meal plan is ready");
      router.push(`/dashboard/meal-plans/${data.id}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Review your health data</CardTitle>
          <CardDescription>
            This is what we&apos;ll use to build your 7-day plan.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <p className="mb-1.5 text-sm font-medium">Conditions</p>
            <div className="flex flex-wrap gap-1.5">
              {patient.conditions.length > 0 ? (
                patient.conditions.map((c) => (
                  <Badge key={c} variant="secondary">
                    {c.replaceAll("_", " ")}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">None recorded</span>
              )}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium">Allergies</p>
            <div className="flex flex-wrap gap-1.5">
              {patient.allergies.length > 0 ? (
                patient.allergies.map((a) => (
                  <Badge key={a} variant="destructive">
                    {a}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">None recorded</span>
              )}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium">Diet preferences</p>
            <div className="flex flex-wrap gap-1.5">
              {patient.dietPreferences.length > 0 ? (
                patient.dietPreferences.map((d) => (
                  <Badge key={d} variant="outline">
                    {d.replaceAll("_", " ")}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">None recorded</span>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 text-sm">
            <p className="flex items-center gap-1.5">
              <CheckCircle2
                className={`size-4 ${patient.hasMedications ? "text-primary" : "text-muted-foreground/40"}`}
              />
              {patient.hasMedications
                ? "Active medications will be checked for interactions"
                : "No active medications on file"}
            </p>
            <p className="flex items-center gap-1.5">
              <CheckCircle2
                className={`size-4 ${patient.hasLabResults ? "text-primary" : "text-muted-foreground/40"}`}
              />
              {patient.hasLabResults
                ? "Latest lab results will inform your targets"
                : "No lab results uploaded yet"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generate your plan</CardTitle>
          <CardDescription>
            We&apos;ll build a full week — breakfast, lunch, dinner, and snacks — tailored to
            the data above. This usually takes under a minute.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button size="lg" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin" data-icon="inline-start" />
                Generating your week...
              </>
            ) : (
              <>
                <Sparkles data-icon="inline-start" />
                Generate 7-day plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
