"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithGoogle, signInWithMagicLink } from "@/lib/auth-actions";

export default function SigninPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription>Sign in to your FoodMed AI account.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Button
            size="lg"
            disabled={isPending}
            onClick={() => startTransition(() => signInWithGoogle())}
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
                  await signInWithMagicLink(email);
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
            New to FoodMed AI?{" "}
            <Link href="/signup" className="text-primary underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
