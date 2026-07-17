"use client";

import { useMemo, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LAB_METRICS } from "@/lib/validation/lab";

type LabPoint = { testDate: string } & Record<string, unknown>;

export function LabTrendChart({ labs }: { labs: LabPoint[] }) {
  const [metric, setMetric] = useState<string>("glucose");
  const metricInfo = LAB_METRICS.find((m) => m.key === metric)!;

  const data = useMemo(
    () =>
      [...labs]
        .reverse()
        .map((lab) => ({
          date: new Date(lab.testDate).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }),
          value: lab[metric] as number | null,
        }))
        .filter((d) => d.value != null),
    [labs, metric],
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-base">Lab trends</CardTitle>
        <Select value={metric} onValueChange={(value) => value && setMetric(value)}>
          <SelectTrigger className="w-48">
            <SelectValue>
              {() => LAB_METRICS.find((m) => m.key === metric)?.label ?? "Select metric"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {LAB_METRICS.map((m) => (
              <SelectItem key={m.key} value={m.key}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No {metricInfo.label.toLowerCase()} data yet — upload a lab report to see trends.
          </p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                  unit={` ${metricInfo.unit}`}
                  width={70}
                />
                <Tooltip
                  formatter={(value) => [`${value} ${metricInfo.unit}`, metricInfo.label]}
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
