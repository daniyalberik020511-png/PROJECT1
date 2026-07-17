import Link from "next/link";
import {
  Activity,
  CalendarCheck,
  ClipboardList,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PLANS } from "@/lib/plans";

const FEATURES = [
  {
    icon: FlaskConical,
    title: "Lab-aware nutrition",
    description:
      "Upload your bloodwork and our AI reads glucose, HbA1c, cholesterol, and more to tailor every meal.",
  },
  {
    icon: Sparkles,
    title: "AI-generated weekly plans",
    description:
      "A full 7-day meal plan built around your conditions, allergies, and medications — ready in minutes.",
  },
  {
    icon: Stethoscope,
    title: "Reviewed by real dietitians",
    description:
      "Registered dietitians check every AI plan and are available for monthly consultations.",
  },
  {
    icon: ClipboardList,
    title: "Smart grocery lists",
    description: "Auto-generated shopping lists grouped by category, ready to check off.",
  },
  {
    icon: Activity,
    title: "Progress tracking",
    description: "Track weight, symptoms, and lab trends over time with clear visual charts.",
  },
  {
    icon: ShieldCheck,
    title: "Medication-aware",
    description:
      "We flag drug-nutrient interactions so your plan never conflicts with your prescriptions.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "My HbA1c dropped a full point in three months. Having a plan that actually accounts for my medication made all the difference.",
    name: "Aliya K.",
    role: "Type 2 diabetes patient",
  },
  {
    quote:
      "I review a dozen AI plans a week now instead of building each one from scratch. It's cut my prep time in half.",
    name: "Dr. Marcus Webb, RD",
    role: "Registered Dietitian",
  },
  {
    quote:
      "The grocery list alone is worth it — I stopped overbuying and started actually cooking what's on the plan.",
    name: "James T.",
    role: "Premium member",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
          <Badge className="mb-6 bg-accent text-accent-foreground">
            AI-powered medical nutrition therapy
          </Badge>
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Personalized meal plans built from your labs, your meds, your conditions.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-balance">
            FoodMed AI turns lab results and health history into a 7-day nutrition plan —
            then a registered dietitian reviews it with you every month.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" render={<Link href="/signup" />}>
              Get your first plan free
            </Button>
            <Button size="lg" variant="outline" render={<Link href="/dietitians" />}>
              Browse dietitians
            </Button>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-border bg-card py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-semibold sm:text-3xl">
              Everything you need to eat for your health
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => (
                <Card key={feature.title}>
                  <CardHeader>
                    <span className="mb-2 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <feature.icon className="size-5" />
                    </span>
                    <CardTitle>{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing teaser */}
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-semibold sm:text-3xl">
              Simple, transparent pricing
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-center text-muted-foreground">
              Start free. Upgrade when you need unlimited plans or dietitian support.
            </p>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {PLANS.map((plan) => (
                <Card
                  key={plan.id}
                  className={plan.highlighted ? "ring-2 ring-primary" : undefined}
                >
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
            <p className="mt-6 text-center">
              <Link href="/pricing" className="text-sm text-primary underline-offset-4 hover:underline">
                Compare all plan details →
              </Link>
            </p>
          </div>
        </section>

        {/* Testimonials */}
        <section className="border-t border-border bg-card py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-2xl font-semibold sm:text-3xl">
              Trusted by patients and dietitians
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <Card key={t.name}>
                  <CardContent className="flex flex-col gap-4 pt-6">
                    <p className="text-sm text-foreground">&ldquo;{t.quote}&rdquo;</p>
                    <div className="text-sm">
                      <p className="font-medium">{t.name}</p>
                      <p className="text-muted-foreground">{t.role}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-2xl bg-primary px-8 py-16 text-center text-primary-foreground">
            <CalendarCheck className="size-10" />
            <h2 className="text-2xl font-semibold sm:text-3xl">
              Ready for a plan built around you?
            </h2>
            <Button size="lg" variant="secondary" render={<Link href="/signup" />}>
              Get started free
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
