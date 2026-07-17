import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default async function DietitianDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin");
  if (session.user.role !== "DIETITIAN") redirect("/dashboard");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Dietitian dashboard is coming soon</CardTitle>
          <CardDescription>
            Thanks for signing up, {session.user.name?.split(" ")[0] ?? "there"}. Patient
            reviews, scheduling, and earnings tools are being built next — you&apos;ll get an
            email when they&apos;re ready.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
