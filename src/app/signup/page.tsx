"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Leaf, Stethoscope, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithGoogle, signInWithMagicLink } from "@/lib/auth-actions";

type SignupRole = "PATIENT" | "DIETITIAN";

export default function SignupPage() {
  const [role, setRole] = useState<SignupRole>("PATIENT");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Create your account</CardTitle>
          <CardDescription>
            Join FoodMed AI as a patient or a registered dietitian.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("PATIENT")}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm transition-colors ${
                role === "PATIENT"
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border hover:bg-muted"
              }`}
            >
              <Leaf className="size-5" />
              Patient
            </button>
            <button
              type="button"
              onClick={() => setRole("DIETITIAN")}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm transition-colors ${
                role === "DIETITIAN"
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border hover:bg-muted"
              }`}
            >
              <Stethoscope className="size-5" />
              Dietitian
            </button>
          </div>

          <Button
            size="lg"
            disabled={isPending}
            onClick={() => startTransition(() => signInWithGoogle(role))}
          >
            Continue with Google
          </Button>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            or
            <div className="h-px flex-1 bg-border" />
          </div>

          {sent ? (
            <p className="rounded-lg bg-accent p-3 text-sm text-accent-foreground">
              Check <strong>{email}</strong> for a magic sign-in link.
            </p>
          ) : (
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                startTransition(async () => {
                  await signInWithMagicLink(email, role);
                  setSent(true);
                });
              }}
            >
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" variant="outline" disabled={isPending}>
                <Mail data-icon="inline-start" />
                Send magic link
              </Button>
            </form>
          )}

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/signin" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
