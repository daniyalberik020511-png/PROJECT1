"use server";

import { cookies } from "next/headers";
import { signIn, signOut, SIGNUP_ROLE_COOKIE } from "@/lib/auth";

export async function signInWithGoogle(role?: "PATIENT" | "DIETITIAN") {
  if (role) {
    const cookieStore = await cookies();
    cookieStore.set(SIGNUP_ROLE_COOKIE, role, {
      maxAge: 60 * 10,
      httpOnly: true,
      sameSite: "lax",
    });
  }
  await signIn("google", { redirectTo: "/dashboard" });
}

export async function signInWithMagicLink(
  email: string,
  role?: "PATIENT" | "DIETITIAN",
) {
  if (role) {
    const cookieStore = await cookies();
    cookieStore.set(SIGNUP_ROLE_COOKIE, role, {
      maxAge: 60 * 10,
      httpOnly: true,
      sameSite: "lax",
    });
  }
  await signIn("resend", { email, redirectTo: "/dashboard" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
