# VSP 2.0 Testing & Decisions (`docs/TESTING.md`)

## Automated Test Suites
- **Unit Tests (`vitest run`):**
  - `tests/unit/env-and-auth.test.ts`
  - `tests/unit/productivity.test.ts`
  - `tests/unit/learning.test.ts`
  - `tests/unit/ai-pipeline.test.ts`
  - `tests/unit/visual-and-security.test.ts`
  - `tests/unit/engagement-and-ics.test.ts`
- **E2E & Responsive Tests (`npx playwright test`):**
  - `tests/e2e/smoke-responsive.spec.ts` (375px, 768px, 1024px, 1440px, 1920px).

## Key Architectural Decisions
1. **Next.js App Router + Supabase:** Eliminated split Angular/Express/MongoDB stack to unify SSR auth, RLS, and pgvector.
2. **Centralized AI Service:** Single `/api/ai/chat` + `src/services/ai/pipeline.ts` enforces auth, model cost routing, and untrusted context sanitization.
3. **FSRS via `ts-fsrs`:** Replaced ad-hoc attempt accuracy with scientifically calibrated spaced repetition.
