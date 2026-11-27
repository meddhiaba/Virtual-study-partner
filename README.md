# Virtual Study Partner 2.0 (VSP 2.0)

**Plan smarter. Learn faster. Achieve more.**

VSP 2.0 is a full-stack Next.js App Router, TypeScript, Tailwind CSS, and Supabase (PostgreSQL + pgvector + Auth + Storage + Realtime) platform uniting productivity, spaced-repetition learning, centralized AI intelligence, visual knowledge graphs, and real-time collaboration.

## Quick Start

1. Copy `.env.example` to `.env.local` and fill in your Supabase & AI provider credentials.
2. Apply SQL migrations in `supabase/migrations/0001_*.sql` through `0007_*.sql` to your Supabase project.
3. Install dependencies and run locally:
   ```bash
   npm install
   npm run dev
   ```
4. Quality gates:
   ```bash
   npm run typecheck
   npm run lint
   npm run test
   npm run build
   npx playwright test
   ```

## Architecture & Docs
- `docs/PRD.md` — 36-functionality scope
- `docs/ARCHITECTURE.md` — System & AI pipeline architecture
- `docs/SECURITY.md` — VSP 1.0 audit remediation & RLS controls
- `docs/DATABASE.md` — PostgreSQL & pgvector schema overview
- `docs/DEPLOYMENT.md` — Vercel, Supabase & Docker deployment guide
- `docs/PROGRESS.md` — Phase-by-phase implementation status
