# VSP 1.0 → VSP 4.0 Security & Codebase Audit (`docs/AUDIT.md`)

**Audit Date:** 2026-11-29  
**Baseline References:** `vsp-v1-baseline` (`c6d739732305976b6c3cbac5c619e4e89d8297f2`) | `vsp-v3-baseline` (`191090e`) | `vsp-v4-baseline` (`164f0cb`)  
**Development Branch:** `develop/v4`

---

## 1. V1 → V3 Remediation & Carried-Forward Verification
All 10 VSP 1.0 findings (`AUD-01` through `AUD-10`) remain remediated on `develop/v4` (branched from verified `vsp-v3-phase-15` at `164f0cb`):
- **Core Stack:** Next.js `16.4.6` (App Router), React `19.3.0`, strict TypeScript `^5`, Tailwind CSS `4.3.3`, Supabase SSR/Auth/PostgreSQL/pgvector, Vercel AI SDK `6.0.339`, Inngest `4.27.0`, Yjs `13.6.33`, `ts-fsrs` `6.0.1`, `pdf-lib` `1.17.1`.
- **Verified Baseline Checks (2026-11-29):** `npm run typecheck` (0 errors), `npm run lint` (0 errors), `npm run test` (`10/10` files, `32/32` tests passing), `50` Next.js routes, `11` SQL migrations (`73` RLS-enabled tables).
- **V3 Controls Preserved:** Central typed tool registry with Zod schemas, payload-bound action approvals, run budgets & workspace kill switch, principal-filtered KB & memory retrieval, consent-gated meeting transcription, OAuth state/PKCE & token revocation, partitioned IndexedDB offline outbox, and JSON-only AI workspace blueprints.

## 2. V4 New Attack Surfaces & Architectural Risks (E01–E27)
1. **Learning Studio & Media Generation (E01–E08):**
   - *Risk:* Unauthorized voice cloning, unconsented live microphone recording, cross-user leakage of cached audio/PPTX/cheat-sheet artifacts, or private homework images sent to unapproved vision endpoints.
   - *Mitigation:* Common artifact-generation pipeline with `user_id`/`workspace_id` scoped cache keys (content hash + prompt/model version + locale), explicit recording consent gates, no voice cloning without consent, and strict provider allowlists.
2. **Academic Center & Timed/Oral Assessments (E09–E14):**
   - *Risk:* Client-side timer tampering on mock exams, duplicate submission score inflation, or presenting AI mastery estimates as official institutional grades.
   - *Mitigation:* Server-authoritative `assessment_sessions` deadlines and idempotent submission scoring; explicit UI labeling distinguishing self-practice/formative estimates from official grades.
3. **Intelligent Scheduler & Research Assistant (E15, E22–E25):**
   - *Risk:* Automatic rescheduling silently moving pinned events or overwriting external calendars; fabricated scholarly citations; private note titles leaking via shared backlink graphs; malformed/credential-leaking workspace exports/imports.
   - *Mitigation:* Deterministic constraint-aware scheduler with preview diffs, undo, and approval gates; identifier-verified scholarly references (Crossref/OpenAlex) that never invent DOIs or full-text claims; permission-filtered backlinks; versioned import/export excluding credentials.
4. **Virtual Study Campus (E16–E21):**
   - *Risk:* Forced camera/audio in focus rooms, unconsented accountability sharing, multiplayer quiz duplicate-submission point farming, copyrighted deck scraping, or unverified university affiliation claims.
   - *Mitigation:* Opt-in rooms with explicit media controls, mutual consent + instant revoke for accountability partners, server-authoritative quiz scoring with idempotency keys, explicit publication/licensing + moderation/report/block controls.
5. **Multilingual RTL & Low-Bandwidth Mode (E26–E27):**
   - *Risk:* Broken RTL layout/overflow in Arabic, XSS via interpolated translations, or indiscriminate caching of sensitive data in low-bandwidth mode.
   - *Mitigation:* `next-intl` typed message catalogs, logical CSS properties (`ms-`, `me-`, `ps-`, `pe-`), `dir="rtl"` validation in Playwright, and partitioned opt-in caching.
