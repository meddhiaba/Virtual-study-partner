# VSP 1.0 → VSP 2.0 → VSP 3.0 Migration Strategy (`docs/MIGRATION.md`)

## 1. Baseline Preservation & Branch Lineage
- **VSP 1.0 Baseline:** `main` commit `c6d739732305976b6c3cbac5c619e4e89d8297f2` tagged `vsp-v1-baseline`. `main` remains untouched until final release approval.
- **VSP 2.0 Checkpoint:** `develop/v2` HEAD `191090ebab065d3cc30a28898c79c3fecffa5cfa` (with tags `vsp-v2-phase-00` through `vsp-v2-phase-11`), tagged `vsp-v3-baseline`.
- **VSP 3.0 Development Branch:** `develop/v3` branched from `develop/v2` (`191090e`) with the user's uncommitted Phase 12 design refresh preserved in commit `e153774`.

## 2. Verified VSP 2.0 Inventory (Carried Forward)
- **Framework:** Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript `^5` (strict), Tailwind CSS `4.3.3`, Motion `14.14.0`, Lucide React, Sonner, `next-themes`.
- **Routes Implemented (40 Next.js build routes):**
  - Public & Auth: `/`, `/login`, `/register`, `/forgot-password`, `/auth/callback`, `/manifest.webmanifest`
  - App Shell: `/dashboard`, `/onboarding`, `/tasks`, `/calendar`, `/focus`, `/habits`, `/goals`, `/notes`, `/courses`, `/documents`, `/flashcards`, `/quizzes`, `/ai`, `/groups`, `/messages`, `/meetings`, `/whiteboard`, `/visuals`, `/github`, `/tools/pdf`, `/voice`, `/research`, `/video`, `/analytics`, `/notifications`, `/settings`
  - API Routes: `/api/health`, `/api/ai/chat`, `/api/github/analyze`, `/api/livekit/token`, `/api/integrations/ics`
- **Database Migrations (7 SQL files, 42 tables with RLS):**
  - `0001_foundation_workspaces_rls.sql` (`profiles`, `workspaces`, `workspace_members`, `workspace_invitations`, `activity_events`)
  - `0002_productivity_modules_rls.sql` (`projects`, `goals`, `goal_milestones`, `tasks`, `subtasks`, `calendar_events`, `focus_sessions`, `habits`, `habit_logs`)
  - `0003_knowledge_learning_rls.sql` (`courses`, `course_chapters`, `notes`, `documents`, `flashcard_decks`, `flashcards`, `flashcard_reviews`, `quizzes`, `quiz_questions`, `quiz_attempts`)
  - `0004_ai_and_rag_rls.sql` (`document_chunks`, `ai_conversations`, `ai_messages`, `ai_usage_logs`, `ai_quotas`)
  - `0005_collaboration_rls.sql` (`study_groups`, `group_memberships`, `conversations`, `messages`, `meetings`, `resource_shares`, `whiteboards`)
  - `0006_visual_and_jobs_rls.sql` (`knowledge_graphs`, `generated_diagrams`, `background_jobs`)
  - `0007_engagement_analytics_integrations_rls.sql` (`notifications`, `push_subscriptions`, `user_achievements`, `external_integrations`)
- **Automated Tests:** 6 Vitest unit test files (18/18 passing), 2 Playwright E2E specs (10/10 passing locally).

## 3. V1 → V2 → V3 Data Migration Plan
| VSP 1.0 Model | VSP 2.0/3.0 PostgreSQL Table(s) | Transformation Notes |
|---|---|---|
| `Utilisateur` | `auth.users` + `public.profiles` + `public.workspaces` + `public.workspace_members` | Each legacy user receives a Personal Workspace (`owner`). |
| `Fiche` + `FicheContent` | `public.notes` + `public.knowledge_sources` | `FicheType.PUBLIC` → workspace share; `PRIVE` → private workspace. Indexed into `knowledge_collections` in V3. |
| `Media` | `public.documents` + Supabase Storage (`workspace-files`) | Private bucket with UUID keys and short-lived signed URLs. |
| `Meet` | `public.meetings` + `public.meeting_consents` | `starts_at` TIMESTAMPTZ + LiveKit room metadata + V3 consent tracking. |
| `FlashcardSet` / `Flashcard` / `Attempt` | `flashcard_decks`, `flashcards`, `flashcard_reviews` | FSRS state (`ts-fsrs`) + V3 `mastery_estimates`. |
| `Progression` | `public.user_achievements` + `public.mastery_estimates` | Recomputed deterministically from verified activity. |

## 4. Password & Non-Destructive Cutover
- Never copy legacy `bcryptjs` hashes; provision via Supabase Admin API with mandatory `resetPasswordForEmail` or OAuth linking.
- Any production data migration uses deterministic `legacy_id -> uuid_v4` mapping, `--dry-run` validation, row-count integrity checks, and transactional rollback.
