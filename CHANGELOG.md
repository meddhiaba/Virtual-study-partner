# Changelog

All notable changes to Virtual Study Partner (VSP 2.0, VSP 3.0 & VSP 4.0) are documented in this file.

## [Unreleased - develop/v4]

### VSP 4.0 Phase 20 — Production Readiness & VSP Alive Visual Overhaul (2026-11-29)
- Applied **VSP Alive: Gen Z × Gen Y** (Section 8) design tokens (`#7955FF`, `#FF587C`, `#D8FA55`, `#24D8D1`, `#FFC65A`, `#74A9FF`, `#F9F7FF` light / `#17132B` dark), `Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono` + `Noto Sans Arabic` typography, custom SVG visual world (`VspCompanionAvatar`, `VspStickerBadge`, `VspCampusHeroArtwork`), Calm/Focus Mode, and `/design-system` component gallery.
- Added `tests/e2e/v4-surfaces.spec.ts` covering `/studio`, `/academics`, `/exams`, `/schedule-inbox`, `/library`, `/campus`, `/design-system`, and `/settings` at `1440px` and `375px` widths plus Arabic RTL, Calm Mode, and Playwright visual screenshots.
- Verified `typecheck`, `lint`, `48/48` Vitest unit tests, `14/14` Playwright E2E tests (`VSP_E2E_PORT=3105`), `57/57` Next.js build routes, and `95` SQL RLS tables across `0001`–`0016`.
- Recorded final release candidate status in `docs/phases/v4-phase-20.md` (`main` untouched pending owner approval).

### VSP 4.0 Phase 19 — Inclusive UX & Competitive Validation (`E26`–`E27`) (2026-11-29)
- Added `supabase/migrations/0016_inclusive_preferences_rls.sql` (`preferred_locale`, `tutor_style`, `low_bandwidth_mode`).
- Implemented EN/FR/AR RTL message catalogs, `Intl` locale formatting, Tunisian Arabic tutor style config, and `InclusivePreferencesPanel` in `/settings`.
- Added `tests/unit/inclusive-ux.test.ts` (including closed-loop benchmark; `48/48` total passing) and updated `docs/BENCHMARKS.md` and `docs/LOCALIZATION.md`.

### VSP 4.0 Phase 18 — Virtual Study Campus (`E16`–`E21`) (2026-11-29)
- Added `supabase/migrations/0015_virtual_study_campus_rls.sql` (6 RLS-protected tables).
- Implemented `/campus` (`StudyCampusView`) and `campus-engine.ts` for focus rooms, mutual-consent accountability partners, idempotent multiplayer quizzes, opt-in public flashcard library, community moderation, and group challenges.
- Added `tests/unit/campus.test.ts` (3 tests; `46/46` total passing).

### VSP 4.0 Phase 17 — Intelligent Planner, Knowledge & Research (`E15`, `E22`–`E25`) (2026-11-29)
- Added `supabase/migrations/0014_scheduler_knowledge_research_rls.sql` (5 RLS-protected tables).
- Implemented `/schedule-inbox` (constraint-aware rescheduler + Eisenhower matrix) and `/library` (bidirectional note links, DOI-verified scholarly references with BibTeX export, portable `vsp-4.0` dry-run import).
- Added `tests/unit/scheduler-and-research.test.ts` (3 tests; `43/43` total passing).

### VSP 4.0 Phase 16 — Academic Center & Examination Intelligence (`E09`–`E14`) (2026-11-29)
- Added `supabase/migrations/0013_academics_and_exams_rls.sql` (7 RLS-protected tables).
- Implemented `/academics` (semester view, deterministic `/20` & `/4` weighted grade/GPA calculator, conflict-aware timetable preview/undo) and `/exams` (reload-persistent timed exam simulator, oral exam, evidence-driven topic mastery with manual override).
- Added `tests/unit/academics-and-exams.test.ts` (3 tests; `40/40` total passing).

### VSP 4.0 Phase 15 — Learning Studio & AI Tutoring (`E01`–`E08`) (2026-11-29)
- Installed `pptxgenjs@4.0.1` and `pdfjs-dist@6.5.438`.
- Added `supabase/migrations/0012_learning_studio_rls.sql` (4 RLS-protected tables).
- Implemented `/studio` (`LearningStudioHub`) and `/api/studio/pptx` for cited podcasts, consent-gated lecture transcripts, PPTX slide exports, cheat sheets, PDF annotations, Socratic tutoring, homework scans, and formative essay evaluation.
- Added `tests/unit/learning-studio.test.ts` (5 tests; `37/37` total passing).

### VSP 4.0 Phase 0 — Repository Audit & Environment Preparation (2026-11-29)
- Branched `develop/v4` from verified `vsp-v3-phase-15` (`164f0cb`) and tagged `vsp-v4-baseline`, keeping `vsp-v1-baseline`, `develop/v2`, `develop/v3`, and `main` untouched.
- Verified baseline `typecheck`, `lint`, and `32/32` Vitest unit tests on `develop/v4`.
- Evaluated V4 candidate packages (`pptxgenjs@4.0.1`, `pdfjs-dist@6.5.438`, `next-intl@4.16.2`, `@axe-core/playwright@4.14.1`) and verified live MCPs (`context7_context7`, `supabase_mcp`, `sentry_sentry`, `figma_figma`).
- Authored VSP 4.0 documentation (`AUDIT.md`, `PRD.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `SECURITY.md`, `TOOLS.md`, `MIGRATION.md`, `BENCHMARKS.md`, `FEATURE_MATRIX.md` with 74 tracked requirements, `PROGRESS.md`, `docs/phases/v4-phase-00.md`).

## [VSP 3.0 - develop/v3]

### VSP 3.0 Phase 15 — Production Readiness & Release Candidate (2026-11-29)
- Added `tests/e2e/v3-surfaces.spec.ts` covering all 9 V3 hubs at desktop and 375px mobile widths.
- Verified `typecheck`, `lint`, `32/32` Vitest unit tests, `12/12` Playwright E2E tests, `50/50` Next.js build routes, and `73/73` SQL RLS tables.
- Documented release candidate status and environment prerequisites in `docs/phases/v3-phase-15.md` (`main` untouched pending owner approval).

### VSP 3.0 Phase 14 — Advanced Offline PWA & Workspace Builder (2026-11-29)
- Installed `idb@8.0.4`, `yjs@13.6.33`, and `y-indexeddb@9.0.12`.
- Added `supabase/migrations/0011_offline_sync_and_builder_rls.sql` (3 RLS-protected tables).
- Implemented Advanced Offline Sync (`/offline`) with partitioned outbox, idempotent replay, conflict & revocation checks, and Yjs CRDT merge.
- Implemented AI Workspace Builder (`/builder`) with Zod-validated blueprints, preview, undo, and code-injection guards.
- Verified `typecheck`, `lint`, `32/32` unit tests, and `50/50` Next.js routes.

### VSP 3.0 Phase 13 — Integration Marketplace & Meeting Intelligence (2026-11-29)
- Added `supabase/migrations/0010_connectors_and_meetings_rls.sql` (7 RLS-protected tables).
- Implemented Integration Marketplace (`/integrations`) with first-party catalog, OAuth state verification, and revocation.
- Extended `/meetings` with Consent-Gated AI Meeting Assistant (timestamped segments, decisions, and review-required action items).
- Verified `typecheck`, `lint`, `29/29` unit tests, and `48/48` Next.js routes.

### VSP 3.0 Phase 12 — Agents & Workflow Automation (2026-11-29)
- Installed `inngest@4.27.0` and added `/api/inngest` durable workflow endpoint (`src/jobs/agent-workflow-jobs.ts`).
- Added `supabase/migrations/0009_agents_and_workflows_rls.sql` (12 RLS-protected tables).
- Implemented Autonomous AI Agents (`/agents`), Multi-Agent Supervisor, Payload-Bound Approvals, and Visual Workflow Studio (`/workflows`) with DAG cycle detection.
- Added `promptfoo.yaml` synthetic red-team config and `tests/unit/agents-and-workflows.test.ts` (5 safety/runtime tests).
- Verified `typecheck`, `lint`, `27/27` unit tests, and `47/47` Next.js routes.

### VSP 3.0 Phase 11 — Personal Intelligence & Adaptive Learning (2026-11-29)
- Added `supabase/migrations/0008_personal_intelligence_rls.sql` (8 RLS-protected tables).
- Implemented Personal AI Knowledge Base (`/knowledge`), Long-Term AI Memory (`/memory`), AI Second Brain (`/brain`), and Adaptive Learning (`/adaptive`).
- Verified `typecheck`, `lint`, `22/22` Vitest unit tests, and `44/44` Next.js production routes.

### VSP 3.0 Phases 1–10 Reconciliation (2026-11-29)
- Verified all 36 carried-forward V2 features across 40 Next.js routes, 7 SQL RLS migrations (42 tables), `typecheck`, `lint`, `vitest run` (18/18), and `next build`.
- Recorded reconciliation evidence in `docs/phases/v3-phases-01-10.md`.

### VSP 3.0 Phase 0 — Repository Audit & Environment Prep (2026-11-29)
- Branched `develop/v3` from `develop/v2` (`191090e`) and preserved uncommitted V2 Phase 12 design refresh (`e153774`).
- Tagged `vsp-v3-baseline` at `191090e` while keeping `vsp-v1-baseline`, `develop/v2`, and `main` untouched.
- Audited V2 codebase & V3 attack surfaces (`docs/AUDIT.md`, `docs/MIGRATION.md`, `docs/SECURITY.md`).
- Authored V3 specifications: `docs/PRD.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/TOOLS.md`, `docs/FEATURE_MATRIX.md`, `docs/AGENT_ARCHITECTURE.md`, `docs/WORKFLOW_ENGINE.md`, `docs/MEMORY_AND_PRIVACY.md`, `docs/AI_EVALUATIONS.md`, `docs/OFFLINE_SYNC.md`, `docs/CONNECTORS.md`, `docs/phases/v3-phase-00.md`.
- Verified MCP servers (`supabase_mcp`, `context7_context7`, `sentry_sentry`, `figma_figma`, `postman_postman`) and candidate V3 packages (`inngest@4.27.0`, `yjs@13.6.33`, `y-indexeddb@9.0.12`, `promptfoo@0.126.0`, `idb@8.0.4`).

## [VSP 2.0 - develop/v2]

### Phase 12 - Modern study workspace design (2026-11-28)
- Redesigned the landing page with a split hero, interactive task/flashcard previews, and clearer study workflows.
- Reworked the dashboard with a focus banner, saved-data metrics, task filters and completion progress, schedule, goals, and helpful empty states.
- Removed the dashboard sample-data loader and replaced its discarded-prompt AI form with direct navigation to the AI coach.
- Refined shared light/dark tokens, cards, buttons, inputs, the responsive sidebar and toolbar, and all auth screens.
- Added keyboard focus containment/restoration for mobile navigation and command search, skip links, accessible task controls, and Quizzes navigation.
- Verified production build (40 routes), type checking, lint, 18 unit tests, and 10 browser tests. Browser checks cover 375/768/1024/1440/1920px, dark-mode mobile screens, persistence, and navigation.
- Added VSP_E2E_PORT so browser checks can run without disturbing another local project.

### Phases 9–11 — Engagement, Integrations, Infrastructure & Production Readiness (2026-11-28)
- Added `supabase/migrations/0007_engagement_analytics_integrations_rls.sql` for `notifications`, `push_subscriptions`, `user_achievements`, and `external_integrations` with RLS.
- Implemented server-verified gamification XP/leveling (`src/lib/gamification/xp.ts`), `/analytics`, `/notifications`, PWA `src/app/manifest.ts`, and `public/sw.js`.
- Implemented RFC 5545 ICS calendar export (`src/lib/integrations/ics.ts`, `/api/integrations/ics`), `Dockerfile`, and `docker-compose.yml`.
- Completed `README.md`, `docs/DEPLOYMENT.md`, `docs/DATABASE.md`, `docs/API.md`, `docs/TESTING.md`, and `docs/phases/phase-09-11.md`.
- Verified full suite: `typecheck`, `lint`, `vitest run` (18/18), `next build` (40/40 routes), and `playwright test` (6/6).

### Phases 7 & 8 — Visual Intelligence, PDF Utilities, Voice, Research & Video (2026-11-28)
- Added `supabase/migrations/0006_visual_and_jobs_rls.sql` for `knowledge_graphs`, `generated_diagrams`, and `background_jobs` with workspace RLS.
- Implemented SSRF guard, GitHub URL parser, and Mermaid validator (`src/lib/security/url-guard.ts`) with unit tests (`tests/unit/visual-and-security.test.ts`).
- Built `/visuals` (React Flow + Mermaid), `/github` + `/api/github/analyze`, `/tools/pdf` (`pdf-lib`), `/voice`, `/research`, and `/video`.

### Phase 6 — Collaboration (2026-11-28)
- Added `supabase/migrations/0005_collaboration_rls.sql` for `study_groups`, `group_memberships`, `conversations`, `messages`, `meetings`, `resource_shares`, and `whiteboards` with workspace RLS.
- Implemented `/api/livekit/token` server-side meeting authorization endpoint.
- Built `/groups`, `/messages`, `/meetings`, and `/whiteboard` (interactive canvas with PNG export).

### Phase 5 — Centralized AI Intelligence (2026-11-28)
- Added `supabase/migrations/0004_ai_and_rag_rls.sql` with `document_chunks` (`vector(768)` + HNSW index + `match_document_chunks` RPC), `ai_conversations`, `ai_messages`, `ai_usage_logs`, and `ai_quotas`.
- Implemented centralized AI pipeline (`src/services/ai/pipeline.ts`), RAG chunker (`src/services/ai/rag.ts`), and authenticated streaming Route Handler (`src/app/api/ai/chat/route.ts`) using Vercel AI SDK (`ai@^6`, `@ai-sdk/google@^3`).
- Built `/ai` workspace with mode switching (Assistant, Study Planner, Quiz Gen, Flashcard Gen, Coach, NL Scheduling).
- Added unit tests (`tests/unit/ai-pipeline.test.ts`).

### Phase 4 — Knowledge & Learning Platform (2026-11-28)
- Added `supabase/migrations/0003_knowledge_learning_rls.sql` for `courses`, `course_chapters`, `notes`, `documents`, `flashcard_decks`, `flashcards`, `flashcard_reviews`, `quizzes`, `quiz_questions`, and `quiz_attempts` with workspace RLS.
- Integrated `ts-fsrs` (`src/lib/learning/fsrs.ts`) and deterministic quiz grading (`src/lib/learning/quiz-scoring.ts`) with unit tests (`tests/unit/learning.test.ts`).
- Built `/notes`, `/courses`, `/flashcards`, `/quizzes`, and `/documents` workspaces.

### Phase 3 — Productivity Platform (2026-11-28)
- Added `supabase/migrations/0002_productivity_modules_rls.sql` for `projects`, `goals`, `goal_milestones`, `tasks`, `subtasks`, `calendar_events`, `focus_sessions`, `habits`, and `habit_logs` with workspace RLS.
- Implemented domain calculations (`calculateGoalProgress`, `calculateHabitStreak`, `detectScheduleConflicts`, `formatDurationSeconds`) in `src/lib/productivity/calculations.ts` with unit tests (`tests/unit/productivity.test.ts`).
- Implemented Zod-validated Server Actions (`src/actions/productivity.ts`) and interactive pages for `/tasks`, `/calendar`, `/focus`, `/habits`, and `/goals`.

### Phase 2 — Premium Frontend & Onboarding (2026-11-28)
- Defined centralized VSP 2.0 design tokens (`#7464E9`, `#10131C`, `#F8FAFC`, `Inter`, `JetBrains Mono`) in `src/app/globals.css` and `docs/DESIGN_SYSTEM.md`.
- Added `ThemeProvider` (`next-themes`), `MotionConfig reducedMotion="user"`, `Sonner`, and accessible UI primitives (`button`, `input`, `card`, `badge`).
- Built responsive `AppShell` (`src/components/layouts/app-shell.tsx`) with collapsible sidebar, workspace switcher, breadcrumbs, quick-create, contextual AI drawer, and instant `⌘K` `CommandPalette`.
- Built Landing Page (`/`), Auth screens (`/login`, `/register`, `/forgot-password`), Onboarding (`/onboarding` + `src/actions/onboarding.ts`), `/dashboard`, and `/settings`.
- Verified responsive rendering across `375px`, `768px`, `1024px`, `1440px`, and `1920px` via Playwright (`6 passed`).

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
