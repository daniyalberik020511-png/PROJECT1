import Link from "next/link";
import { requirePatient } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlaskConical, Sparkles, UtensilsCrossed } from "lucide-react";

export default async function DashboardOverviewPage() {
  const { session, patient } = await requirePatient();

  const [activePlan, latestLab] = await Promise.all([
    prisma.mealPlan.findFirst({
      where: { patientId: patient.id, status: { in: ["ACTIVE", "REVIEWED"] } },
      orderBy: { weekStartDate: "desc" },
      include: { days: true },
    }),
    prisma.labResult.findFirst({
      where: { patientId: patient.id },
      orderBy: { testDate: "desc" },
    }),
  ]);

  const profileComplete = Boolean(
    patient.dateOfBirth && patient.heightCm && patient.weightKg,
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Welcome back, {session.user.name?.split(" ")[0] ?? "there"}
        </h1>
        <p className="text-muted-foreground">Here&apos;s where things stand this week.</p>
      </div>

      {!profileComplete && (
        <Card className="border-warning/40 bg-warning/10">
          <CardHeader>
            <CardTitle className="text-base">Finish setting up your health profile</CardTitle>
            <CardDescription>
              We need a few more details before we can generate an accurate meal plan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" render={<Link href="/dashboard/profile" />}>
              Complete profile
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <span className="mb-2 flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <UtensilsCrossed className="size-4.5" />
            </span>
            <CardTitle className="text-base">Current meal plan</CardTitle>
            <CardDescription>
              {activePlan
                ? `Week of ${activePlan.weekStartDate.toLocaleDateString()}`
                : "No active plan yet"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activePlan ? (
              <Button size="sm" variant="outline" render={<Link href={`/dashboard/meal-plans/${activePlan.id}`} />}>
                View plan
              </Button>
            ) : (
              <Button size="sm" render={<Link href="/dashboard/generate" />}>
                <Sparkles data-icon="inline-start" />
                Generate a plan
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <span className="mb-2 flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <FlaskConical className="size-4.5" />
            </span>
            <CardTitle className="text-base">Latest lab result</CardTitle>
            <CardDescription>
              {latestLab
                ? `Uploaded ${latestLab.testDate.toLocaleDateString()}`
                : "No lab results uploaded"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline" render={<Link href="/dashboard/labs" />}>
              {latestLab ? "View results" : "Upload labs"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Health conditions</CardTitle>
            <CardDescription>Used to tailor every plan we generate.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {patient.conditions.length > 0 ? (
              patient.conditions.map((c) => (
                <Badge key={c} variant="secondary">
                  {c.replaceAll("_", " ")}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">None recorded</span>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
