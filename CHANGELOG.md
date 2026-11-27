# Changelog

All notable changes to Virtual Study Partner 2.0 (VSP 2.0) are documented in this file.

## [Unreleased - develop/v2]

### Phase 1 — Next.js Foundation (2026-11-28)
- Removed legacy Angular 18 and Express 5 directories on `develop/v2` (preserved at `vsp-v1-baseline`).
- Initialized Next.js 16.4.6 App Router with strict TypeScript, Tailwind CSS v4, and `src/` architecture.
- Added Zod environment validation (`src/lib/env.ts`), security headers (`next.config.ts`), and `.env.example`.
- Implemented Supabase SSR/Browser/Admin clients, auth middleware, PKCE callback (`/auth/callback`), healthcheck (`/api/health`), and Zod-validated Auth Server Actions (`src/actions/auth.ts`).
- Created foundational PostgreSQL + pgvector + RLS migration (`supabase/migrations/0001_foundation_workspaces_rls.sql`).
- Configured Vitest (`vitest.config.ts`) and GitHub Actions CI (`.github/workflows/ci.yml`).

### Phase 0 — Repository Audit & Environment Preparation (2026-11-28)
- Preserved VSP 1.0 baseline at tag `vsp-v1-baseline` (`c6d7397`).
- Created `develop/v2` branch for VSP 2.0 transformation.
- Audited legacy Angular 18 / Express 5 / Prisma 6 / MongoDB codebase and documented 10 security & architecture findings in `docs/AUDIT.md`.
- Authored `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/SECURITY.md`, `docs/TOOLS.md`, `docs/MIGRATION.md`, `AGENTS.md`, `docs/PROGRESS.md`, and `docs/phases/phase-00.md`.
