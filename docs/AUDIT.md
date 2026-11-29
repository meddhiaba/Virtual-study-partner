# VSP 1.0 → VSP 3.0 Security & Codebase Audit (`docs/AUDIT.md`)

**Audit Date:** 2026-11-29  
**Baseline Reference:** `vsp-v1-baseline` (`c6d739732305976b6c3cbac5c619e4e89d8297f2`) | `vsp-v3-baseline` (`191090e`)  
**Development Branch:** `develop/v3`

---

## 1. V1 → V2 Remediation Verification
All 10 VSP 1.0 findings (`AUD-01` through `AUD-10`) were remediated in V2 by retiring the Angular/Express/MongoDB/Prisma stack and migrating to Next.js App Router + Supabase Auth + PostgreSQL RLS:
- `AUD-01/02` (unauthenticated/IDOR fiches) → Supabase Auth + RLS on `notes`, `documents`, `workspaces`.
- `AUD-03` (unauthenticated AI) → `requireAuth()` + workspace quota checks in `/api/ai/chat`.
- `AUD-04/05` (public `/uploads` & unsafe multer) → private Supabase Storage + signed URLs + Zod validation.
- `AUD-06` (flashcard IDOR/TOCTOU) → RLS + server-side ownership checks.
- `AUD-07` (unauthenticated Socket.IO) → Supabase Realtime + server-signed LiveKit tokens.
- `AUD-08/09` (broken admin & deprecated Gemini) → workspace RBAC + Vercel AI SDK (`gemini-2.5-flash`).
- `AUD-10` (secrets) → no `.env` secrets in Git history; Zod env validation in `src/lib/env.ts`.

## 2. V2 → V3 Gap & Attack Surface Audit
Inspecting the V2 codebase (`develop/v2` at `191090e`) reveals the following areas to address in V3:
1. **Persistence Parity:** Several V2 UI modules use `use-local-crud.ts` (`localStorage`) as an offline/local-dev fallback when Supabase credentials are absent. V3 must maintain clean server-backed APIs/actions while upgrading local storage to a partitioned, conflict-safe IndexedDB outbox + Yjs CRDTs (Phase 14) that clears sensitive caches on logout.
2. **Next.js Middleware Deprecation Notice:** `src/middleware.ts` triggers Next.js 16 deprecation guidance; verify compatibility and keep auth/session refresh clean.
3. **New V3 Attack Surfaces:**
   - **Autonomous Agents & Multi-Agent Delegation (Features 37, 43):** Prompt injection via retrieved documents/webpages attempting unauthorized tool calls, budget exhaustion, or privilege escalation. Mitigated via central typed tool registry, Zod schemas, explicit approval tokens bound to payload + expiry, and no shell/raw SQL/arbitrary URL access.
   - **Workflow Automation (Feature 38):** Cyclic graphs, duplicate webhook/event triggers, stale approvals. Mitigated via DAG cycle detection before publish, idempotency keys, and Inngest durable execution.
   - **Long-Term Memory & Personal KB (Features 39, 45):** Cross-tenant retrieval leakage or stale embeddings after deletion. Mitigated via principal-filtered `pgvector` queries and cascading deletion invalidation.
   - **Meeting Intelligence (Feature 42):** Recording/transcription without participant consent. Mitigated via explicit `meeting_consents` gate before transcription starts.
   - **Integration Marketplace (Feature 44):** OAuth CSRF, overly broad scopes, unverified webhooks. Mitigated via state/PKCE checks, server-only encrypted token storage, least-privilege scopes, and webhook signature verification.
