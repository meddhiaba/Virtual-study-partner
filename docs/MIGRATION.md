# VSP 1.0 → VSP 2.0 Migration Strategy (`docs/MIGRATION.md`)

## 1. Baseline Preservation
- **Git Baseline:** Original `main` commit `c6d739732305976b6c3cbac5c619e4e89d8297f2` is tagged as `vsp-v1-baseline` and pushed to `origin`.
- **`main` Branch:** Remains untouched until Phase 11 final release approval.

## 2. Data Model Mapping (MongoDB/Prisma → Supabase PostgreSQL)

| VSP 1.0 Model | VSP 2.0 PostgreSQL Table(s) | Transformation Notes |
|---|---|---|
| `Utilisateur` | `auth.users` + `public.profiles` + `public.workspaces` + `public.workspace_members` | Each legacy user receives a Personal Workspace (`owner`). Legacy `ADMIN` maps to platform/workspace role. |
| `Fiche` + `FicheContent` | `public.notes` (and/or `public.documents`) | `FicheType.PUBLIC` → workspace/public share visibility; `PRIVE` → private workspace. `FicheContent` blocks merged into ordered Tiptap JSON + attachment refs. |
| `Media` | `public.documents` + Supabase Storage (`workspace-files` private bucket) | Local `/uploads/*` files re-uploaded to private Storage with UUID keys and signed URLs. |
| `Meet` | `public.meetings` | `lien`, `date`, `heure` converted to `starts_at` TIMESTAMPTZ + LiveKit room metadata. |
| `FlashcardSet` | `public.flashcard_decks` | Scoped to `workspace_id` and `created_by`. |
| `Flashcard` | `public.flashcards` | Initialized with default FSRS state (`stability=0`, `difficulty=0`, `state=0`, `due=now()`). |
| `FlashcardAttempt` | `public.flashcard_reviews` | Mapped to FSRS review log (`rating` derived from `correct`: `true` → `Good(3)`, `false` → `Again(1)`). |
| `Progression` | Computed / `public.user_stats` | Recomputed deterministically from `flashcard_reviews` to guarantee integrity. |

## 3. Password & Authentication Migration
- **Never** copy or trust legacy `bcryptjs` hashes directly into custom auth.
- Users are provisioned in `auth.users` via Supabase Admin API (`email_confirm: true` for verified emails) with a **mandatory secure password reset flow** (`resetPasswordForEmail`) on first VSP 2.0 sign-in, or OAuth linking.

## 4. Non-Destructive Migration Script Plan
When production MongoDB data is exported:
1. **ID Mapping Table:** Maintain a deterministic `legacy_id -> uuid_v4` mapping JSON/table so re-runs are idempotent.
2. **Dry-Run Mode (`--dry-run`):** Validates all records, foreign keys, and file checksums without writing to PostgreSQL.
3. **Integrity Checks:** Verify row counts (`users`, `fiches`, `flashcards`, `attempts`) and orphan checks post-import.
4. **Rollback Procedure:** Wrap workspace/table inserts in a transaction or tag migrated rows with `migrated_from_v1 = true` for clean targeted rollback.
