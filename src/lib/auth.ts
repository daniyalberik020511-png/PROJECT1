import NextAuth, { type DefaultSession } from "next-auth";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/enums";

export const SIGNUP_ROLE_COOKIE = "foodmed_signup_role";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: "FoodMed AI <onboarding@resend.dev>",
    }),
  ],
  session: { strategy: "database" },
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.role = (user as unknown as { role: Role }).role;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      const cookieStore = await cookies();
      const intendedRole = cookieStore.get(SIGNUP_ROLE_COOKIE)?.value;

      if (intendedRole === "DIETITIAN") {
        await prisma.user.update({
          where: { id: user.id },
          data: { role: "DIETITIAN" },
        });
        await prisma.dietitian.create({ data: { userId: user.id! } });
      } else {
        await prisma.patient.create({ data: { userId: user.id! } });
      }
    },
  },
});
