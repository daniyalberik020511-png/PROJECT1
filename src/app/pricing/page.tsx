import Link from "next/link";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PLANS } from "@/lib/plans";

const COMPARISON_ROWS: { label: string; free: boolean | string; basic: boolean | string; premium: boolean | string }[] = [
  { label: "AI meal plans / month", free: "1", basic: "Unlimited", premium: "Unlimited" },
  { label: "Lab result upload & AI analysis", free: true, basic: true, premium: true },
  { label: "Grocery list generation", free: false, basic: true, premium: true },
  { label: "Lab & weight trend charts", free: false, basic: true, premium: true },
  { label: "Symptom logging", free: true, basic: true, premium: true },
  { label: "Dietitian consultations", free: false, basic: "Pay per session", premium: "1 included / month" },
  { label: "Dietitian plan review", free: false, basic: false, premium: true },
  { label: "Email support", free: false, basic: true, premium: "Priority" },
];

function Cell({ value }: { value: boolean | string }) {
  if (typeof value === "boolean") {
    return value ? (
      <Check className="mx-auto size-4 text-primary" />
    ) : (
      <X className="mx-auto size-4 text-muted-foreground/40" />
    );
  }
  return <span className="text-sm">{value}</span>;
}

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-20 text-center">
          <h1 className="text-4xl font-semibold tracking-tight">Plans for every stage</h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Start free with one AI-generated meal plan a month. Upgrade for unlimited plans,
            grocery lists, and dietitian support.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PLANS.map((plan) => (
              <Card key={plan.id} className={plan.highlighted ? "ring-2 ring-primary" : undefined}>
                <CardHeader>
                  {plan.highlighted && (
                    <Badge className="mb-2 w-fit bg-primary text-primary-foreground">
                      Most popular
                    </Badge>
                  )}
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.tagline}</CardDescription>
                  <p className="mt-2">
                    <span className="text-3xl font-semibold">${plan.price}</span>
                    <span className="text-muted-foreground">/month</span>
                  </p>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <ul className="flex flex-col gap-2 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.highlighted ? "default" : "outline"}
                    render={<Link href="/signup" />}
                  >
                    {plan.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 pb-24">
          <h2 className="mb-6 text-center text-xl font-semibold">Compare plans</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 font-medium">Feature</th>
                  <th className="px-4 py-3 text-center font-medium">Free</th>
                  <th className="px-4 py-3 text-center font-medium">Basic</th>
                  <th className="px-4 py-3 text-center font-medium">Premium</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">{row.label}</td>
                    <td className="px-4 py-3 text-center">
                      <Cell value={row.free} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Cell value={row.basic} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Cell value={row.premium} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Need something custom?{" "}
            <Link href="/signup" className="text-primary underline-offset-4 hover:underline">
              Contact us after signing up
            </Link>
            .
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
