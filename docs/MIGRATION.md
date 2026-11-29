# VSP 1.0 → VSP 4.0 Migration Strategy (`docs/MIGRATION.md`)

## 1. Baseline Preservation & Branch Lineage
- **VSP 1.0 Baseline:** `main` commit `c6d739732305976b6c3cbac5c619e4e89d8297f2` tagged `vsp-v1-baseline`. `main` remains untouched until final release approval.
- **VSP 2.0 Checkpoint:** `develop/v2` HEAD `191090ebab065d3cc30a28898c79c3fecffa5cfa` (`vsp-v3-baseline`).
- **VSP 3.0 Checkpoint:** `develop/v3` HEAD `164f0cb` (`vsp-v3-phase-15`).
- **VSP 4.0 Development Branch:** `develop/v4` branched from `164f0cb` and tagged `vsp-v4-baseline`.

## 2. Verified VSP 3.0 Inventory (Carried Forward into V4)
- **Framework:** Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript `^5` (strict), Tailwind CSS `4.3.3`.
- **Routes Implemented:** `50` Next.js build routes (public, auth, 35 app shell pages, 7 API routes).
- **Database Migrations:** `11` SQL migrations (`0001`–`0011`, `73` RLS-enabled tables).
- **Automated Tests:** `10` Vitest unit test files (`32/32` passing), `3` Playwright E2E specs (`12/12` passing in V3 Phase 15).

## 3. V4 Incremental Schema & Cutover Strategy
- **Zero-Duplicate Extension:** V4 extends existing V3 tables (`documents`, `notes`, `courses`, `tasks`, `calendar_events`, `flashcard_decks`, `quizzes`, `transcripts`, `mastery_estimates`, `background_jobs`) and adds normalized V4 tables in `0012`+ migrations only where existing tables cannot be extended.
- **V1 → V4 Data Migration:** Preserves V1→V2→V3 deterministic `legacy_id -> uuid_v4` mapping, `--dry-run` validation, row-count integrity checks, transactional rollback, and Supabase password reset/OAuth provisioning (never copying legacy `bcryptjs` hashes).
