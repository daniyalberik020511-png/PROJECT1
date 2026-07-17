"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LAB_METRICS } from "@/lib/validation/lab";

type Lab = {
  id: string;
  testDate: string;
  aiAnalysis: string | null;
} & Record<string, unknown>;

export function LabHistoryList({ labs }: { labs: Lab[] }) {
  const router = useRouter();

  async function handleDelete(id: string) {
    const res = await fetch(`/api/labs/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Couldn't delete this result");
      return;
    }
    toast.success("Deleted");
    router.refresh();
  }

  if (labs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No lab results uploaded yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {labs.map((lab) => {
        const recordedMetrics = LAB_METRICS.filter((m) => lab[m.key] != null);
        return (
          <Card key={lab.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <CardTitle className="text-base">
                {new Date(lab.testDate).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => handleDelete(lab.id)}
                aria-label="Delete lab result"
              >
                <Trash2 className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {recordedMetrics.length > 0 && (
                <div className="flex flex-wrap gap-3 text-sm">
                  {recordedMetrics.map((m) => (
                    <span key={m.key} className="rounded-md bg-muted px-2 py-1">
                      {m.label}: <strong>{String(lab[m.key])}</strong> {m.unit}
                    </span>
                  ))}
                </div>
              )}
              {lab.aiAnalysis && (
                <p className="text-sm text-muted-foreground">{lab.aiAnalysis}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
