# FoodMed AI

AI-generated medical nutrition therapy meal plans, built with Next.js 16, Prisma 7, Auth.js v5, and the Claude API.

This is the Phase 1 MVP: auth, patient health profile, lab upload with AI OCR, AI meal plan generation, plan display, and grocery lists. Dietitian marketplace, Stripe billing, and progress tracking are scaffolded in the schema but not yet built (see `PHASE 2-4` in the original spec).

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind v4 + shadcn/ui
- Prisma 7 (driver adapters, `@prisma/adapter-pg`) + PostgreSQL
- Auth.js v5 — Google OAuth + Resend magic link, database sessions
- Anthropic Claude (`claude-sonnet-4-5-20250929`) for lab OCR and meal plan generation
- React Hook Form + Zod, TanStack Query, Recharts

## Setup

1. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — a Postgres connection string (Supabase recommended for production)
   - `AUTH_SECRET` — any random string (`npx auth secret` generates one)
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — from Google Cloud Console OAuth credentials
   - `ANTHROPIC_API_KEY` — required for lab upload and meal plan generation to work
   - `RESEND_API_KEY` — required for magic-link email sign-in

2. Install dependencies and push the schema:

   ```bash
   npm install
   npx prisma generate
   npx prisma db push   # or `prisma migrate dev` against a real Postgres instance
   npx prisma db seed   # optional: sample dietitians, patients, labs, a meal plan
   ```

   For local development without a hosted Postgres instance, `npx prisma dev` starts an ephemeral local database — print its connection string and put it in `DATABASE_URL`. It's meant for local iteration only; some long dev sessions have shown occasional dropped connections, which does not happen against a real Postgres/Supabase instance.

3. Run the app:

   ```bash
   npm run dev
   ```

## Notes

- `AGENTS.md` points AI coding agents at `node_modules/next/dist/docs` — this project uses Next.js 16 conventions (async `params`/`searchParams`, `use cache`, etc.), which differ from older training data.
- shadcn/ui components here are built on `@base-ui/react`, not Radix — polymorphism uses the `render` prop (`<Button render={<Link href="/x" />}>`), not `asChild`.
- Prisma 7 no longer accepts a `url` in `schema.prisma`; the connection is configured in `prisma.config.ts` and passed to `PrismaClient` via `@prisma/adapter-pg` (see `src/lib/prisma.ts`).
