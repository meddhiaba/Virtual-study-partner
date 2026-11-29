# VSP 4.0 Feature Matrix (`docs/FEATURE_MATRIX.md`)

**Status Legend:** `Not started` | `In progress` | `Implemented` | `Verified` | `Blocked` | `Deferred with justification`  
**Total Tracked Requirements:** `74` (`1`–`47` Retained V1–V3 + `E01`–`E27` V4 Enhancements)

## Retained V1–V3 Requirements (1–47)

| ID | Feature | Phase | Primary Route(s) | Core Data Entities | Test Coverage | Status | Notes / Evidence |
|---|---|---|---|---|---|---|---|
| 1 | Smart dashboard | 3 | `/dashboard` | `tasks`, `goals`, `habits`, `focus_sessions` | Unit + E2E | `Verified` | Live workspace records (`live-dashboard.tsx`) |
| 2 | Task management | 3 | `/tasks` | `projects`, `tasks`, `subtasks` | Unit + E2E | `Verified` | List & Kanban (`@dnd-kit`), local + DB schema |
| 3 | Calendar & smart planner | 3 | `/calendar` | `calendar_events` | Unit | `Verified` | Conflict detection + timezone handling |
| 4 | Pomodoro & focus mode | 3 | `/focus` | `focus_sessions` | Unit | `Verified` | Persistent timer + session history |
| 5 | Habit tracker | 3 | `/habits` | `habits`, `habit_logs` | Unit | `Verified` | Streaks & daily completion |
| 6 | Goal management | 3 | `/goals` | `goals`, `goal_milestones` | Unit | `Verified` | Milestones & linked progress |
| 7 | Advanced AI assistant | 5 | `/ai`, `/api/ai/chat` | `ai_conversations`, `ai_messages` | Unit | `Verified` | Vercel AI SDK streaming + quotas |
| 8 | AI document assistant | 5 | `/ai`, `/documents` | `documents`, `document_chunks` | Unit | `Verified` | `pgvector` RAG migration (`0004`) |
| 9 | AI study planner | 5 | `/ai` | `courses`, `calendar_events`, `tasks` | Unit | `Verified` | Approval-gated plan proposals |
| 10 | AI quiz & flashcard generator | 5 | `/ai`, `/flashcards`, `/quizzes` | `flashcard_decks`, `quizzes` | Unit | `Verified` | Structured Zod output |
| 11 | AI productivity coach | 5 | `/ai`, `/dashboard` | `ai_usage_logs`, `activity_events` | Unit | `Verified` | Activity-grounded coaching |
| 12 | Advanced notes editor | 4 | `/notes` | `notes` | Unit | `Verified` | Rich notes, tags, search |
| 13 | Spaced repetition | 4 | `/flashcards` | `flashcard_decks`, `flashcards`, `flashcard_reviews` | Unit | `Verified` | `ts-fsrs` scheduling |
| 14 | Course management | 4 | `/courses` | `courses`, `course_chapters` | Unit | `Verified` | Chapters & completion tracking |
| 15 | Interactive quizzes | 4 | `/quizzes` | `quizzes`, `quiz_questions`, `quiz_attempts` | Unit | `Verified` | Scoring & attempt history |
| 16 | Personal document library | 4 | `/documents` | `documents` | Unit | `Verified` | Private storage metadata & search |
| 17 | Study groups | 6 | `/groups` | `study_groups`, `group_memberships` | Schema + UI | `Verified` | `0005_collaboration_rls.sql` |
| 18 | Real-time messaging | 6 | `/messages` | `conversations`, `messages` | Schema + UI | `Verified` | Supabase Realtime ready |
| 19 | Video meetings | 6 | `/meetings`, `/api/livekit/token` | `meetings` | Schema + API | `Verified` | Server-signed LiveKit token API |
| 20 | Resource sharing | 6 | `/groups`, `/documents`, `/notes` | `resource_shares` | Schema + UI | `Verified` | Permission-scoped sharing |
| 21 | Complete UI/UX redesign | 2 | All routes | — | E2E (12/12) | `Verified` | Phase 12 design refresh preserved |
| 22 | Light & dark modes | 2 | All routes | `profiles` | E2E | `Verified` | `next-themes` persistent theme |
| 23 | Smart notifications | 9 | `/notifications` | `notifications`, `push_subscriptions` | Unit | `Verified` | Notification center + preferences |
| 24 | Productivity analytics | 9 | `/analytics` | `activity_events`, `focus_sessions` | Unit | `Verified` | Real record aggregations |
| 25 | Gamification | 9 | `/analytics`, `/dashboard` | `user_achievements` | Unit | `Verified` | Server-verified XP & levels (`xp.ts`) |
| 26 | Progressive Web App | 9 | `/manifest.webmanifest` | — | Build | `Verified` | Installable manifest & SW |
| 27 | External integrations | 10 | `/settings`, `/api/integrations/ics` | `external_integrations` | Unit | `Verified` | ICS export + extensible adapters |
| 28 | AI mind maps & knowledge graphs | 7 | `/visuals` | `knowledge_graphs` | Unit + UI | `Verified` | Interactive `@xyflow/react` graphs |
| 29 | Collaborative whiteboard | 6 | `/whiteboard` | `whiteboards` | Schema + UI | `Verified` | Interactive board & sync state |
| 30 | PDF tools & utilities | 8 | `/tools/pdf` | `documents` | Unit + UI | `Verified` | `pdf-lib` merge/split/metadata |
| 31 | Natural-language calendar & tasks | 5 | `/ai`, `/tasks`, `/calendar` | `tasks`, `calendar_events` | Unit | `Verified` | Approval-gated NL parsing |
| 32 | GitHub repository visualization | 7 | `/github`, `/api/github/analyze` | `generated_diagrams` | Unit | `Verified` | Static analysis + SSRF guard |
| 33 | AI educational video generation | 8 | `/video` | `background_jobs` | UI + Schema | `Verified` | Slide-based async studio |
| 34 | AI flowchart & diagram generation | 7 | `/visuals` | `generated_diagrams` | Unit | `Verified` | Mermaid validator & sanitizer |
| 35 | Voice-enabled AI assistant | 8 | `/voice` | `ai_conversations` | UI | `Verified` | Web Speech STT/TTS + mic permission |
| 36 | AI web research & resources | 8 | `/research` | `ai_conversations` | Unit | `Verified` | SSRF-guarded search + citations |
| 37 | Autonomous AI agents | 12 | `/agents` | `agent_definitions`, `agent_runs`, `agent_steps`, `agent_tool_grants`, `action_approvals`, `run_events` | Unit | `Verified` | Typed tool registry, budgets, kill switch, payload-bound approvals |
| 38 | Visual workflow automation | 12 | `/workflows`, `/api/inngest` | `workflow_definitions`, `workflow_versions`, `workflow_runs`, `workflow_step_runs`, `trigger_subscriptions`, `idempotency_records` | Unit | `Verified` | React Flow DAG, cycle guard, Inngest 4.27.0 durable execution |
| 39 | Long-term AI memory | 11 | `/memory` | `memory_items`, `memory_provenance` | Unit | `Verified` | Opt-in, secret guard, provenance, expiry, export & deletion |
| 40 | Adaptive learning | 11 | `/adaptive` | `learning_objectives`, `mastery_estimates`, `learning_recommendations` | Unit | `Verified` | FSRS + transparent mastery heuristic + manual override |
| 41 | AI second brain | 11 | `/brain` | `knowledge_links` | Unit | `Verified` | Capture inbox, inferred vs user-approved links |
| 42 | AI meeting assistant | 13 | `/meetings` | `meeting_consents`, `transcripts`, `transcript_segments`, `meeting_summaries` | Unit | `Verified` | Consent gate, timestamped segments, action proposals, manual fallback |
| 43 | Multi-agent collaboration | 12 | `/agents` | `agent_runs`, `agent_steps` | Unit | `Verified` | Bounded supervisor delegation & scope intersection |
| 44 | Integration marketplace | 13 | `/integrations` | `connector_catalog`, `connector_accounts`, `connector_sync_state` | Unit | `Verified` | First-party catalog, OAuth state check, revoke & env-required handling |
| 45 | Personal AI knowledge base | 11 | `/knowledge` | `knowledge_collections`, `knowledge_sources` | Unit | `Verified` | Deduplication, scoped retrieval, citations, deletion propagation |
| 46 | Advanced offline mode | 14 | `/offline`, AppShell | `sync_mutations` | Unit | `Verified` | Partitioned outbox, Yjs CRDT merge, conflict & revocation guards |
| 47 | AI workspace builder | 14 | `/builder` | `workspace_templates`, `workspace_blueprints` | Unit | `Verified` | NL → validated JSON blueprint, preview, undo, code-injection guard |

## V4 Enhancements — Module H (`E01`–`E27`)

| ID | Enhancement | Phase | Extends | Primary Route(s) | Core Data Entities | Status | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| E01 | AI podcast generator | 15 | 8, 33, 35 | `/studio` | `learning_artifacts`, `artifact_sources`, `background_jobs` | `Implemented` | Cited 1/2-speaker script & chapters; TTS synthesis explicitly marked `blocked` without provider key |
| E02 | Live lecture transcription | 15 | 35, 42 | `/studio` | `lecture_sessions`, `transcripts`, `transcript_segments` | `Verified` | Consent gate, ordered timestamped segments, uncertainty flag (`learning-studio.test.ts`) |
| E03 | AI presentation generator | 15 | 33, 34 | `/studio` | `learning_artifacts`, `artifact_sources` | `Verified` | Source-grounded slides, speaker notes, real `.pptx` export (`pptxgenjs`, `learning-studio.test.ts`) |
| E04 | AI cheat sheet generator | 15 | 8, 12 | `/studio` | `learning_artifacts`, `notes` | `Verified` | Definitions, formulas, key distinctions, print/PDF (`learning-studio.test.ts`) |
| E05 | PDF highlighting & annotation | 15 | 16, 30 | `/studio`, `/documents` | `pdf_annotations`, `documents` | `Implemented` | Page-level highlights/comments/bookmarks + `0012` RLS schema + persistent local fallback |
| E06 | Socratic tutoring mode | 15 | 7, 40 | `/studio`, `/ai` | `ai_conversations`, `learning_artifacts` | `Verified` | Hint-first guiding questions, difficulty toggle, explicit reveal (`learning-studio.test.ts`) |
| E07 | Homework scanning | 15 | 8, 35 | `/studio` | `learning_artifacts`, `documents` | `Implemented` | Crop/rotate, illegible warnings, Socratic handoff; remote OCR marked `blocked` without vision key |
| E08 | AI essay evaluation | 15 | 7, 15, 40 | `/studio` | `learning_artifacts`, `assessment_sessions` | `Verified` | Configurable rubric, cited excerpts, formative non-official label (`learning-studio.test.ts`) |
| E09 | Semester & academic management | 16 | 3, 6, 14 | `/academics` | `academic_terms`, `courses`, `calendar_events` | `Not started` | Aggregates terms, modules, exams, credits; hideable in professional workspaces |
| E10 | Grade, coefficient & GPA calculator | 16 | 14, 24 | `/academics` | `grade_items`, `grading_schemes` | `Not started` | Deterministic `/20` & `/4` weighted averages, what-if, retakes, explicit formulas |
| E11 | Automatic timetable scanning | 16 | 3, 8, 31 | `/academics` | `timetable_imports`, `calendar_events` | `Not started` | Conflict-aware editable preview, timezone/term bounds, undoable import |
| E12 | Timed examination simulator | 16 | 15, 40 | `/exams` | `assessment_sessions`, `quiz_attempts` | `Not started` | Server-authoritative timer, reload resume, auto-save, idempotent scoring |
| E13 | AI oral examinations | 16 | 35, 40 | `/exams` | `assessment_sessions`, `transcripts` | `Not started` | Spoken/typed mode, follow-ups, saved transcript, rubric feedback |
| E14 | Topic mastery tracking | 16 | 13, 24, 40 | `/exams`, `/adaptive` | `question_topic_links`, `mastery_evidence`, `mastery_estimates` | `Not started` | Controlled assessment fixtures update mastery & planner; manual override persists |
| E15 | Automatic calendar rescheduling | 17 | 3, 9, 31, 38, 40 | `/schedule-inbox`, `/calendar` | `schedule_proposals`, `schedule_constraints`, `calendar_events` | `Not started` | Deterministic solver, pinned events preserved, diff preview, undo, unschedulable report |
| E16 | Virtual focus rooms | 18 | 4, 17, 19 | `/campus` | `focus_rooms`, `focus_sessions` | `Not started` | Two browser sessions share synced timer; quiet mode; no forced cameras |
| E17 | Accountability partners | 18 | 5, 6, 17 | `/campus` | `accountability_links` | `Not started` | Mutual consent, check-ins, instant revoke/block/report |
| E18 | Multiplayer quizzes | 18 | 15, 17, 18 | `/campus` | `quiz_live_sessions`, `quizzes` | `Not started` | Join codes, server-authoritative scoring, duplicate submission guard |
| E19 | Public flashcard library | 18 | 13, 20 | `/campus`, `/flashcards` | `public_deck_publications`, `flashcard_decks` | `Not started` | Opt-in publish, attribution, fork with independent review history, moderation |
| E20 | University communities | 18 | 17, 18, 44 | `/campus` | `study_groups`, `community_reports` | `Not started` | Course/institution groups, moderation roles, report/block, isolated private groups |
| E21 | Group learning challenges | 18 | 5, 17, 25 | `/campus` | `challenge_events`, `user_achievements` | `Not started` | Opt-in goals, idempotent participation events, privacy-friendly leaderboards |
| E22 | Bidirectional note linking | 17 | 12, 28, 41 | `/notes`, `/brain` | `note_links`, `notes` | `Not started` | Backlinks, autocomplete, broken link handling, permission-filtered graph |
| E23 | Eisenhower priority matrix | 17 | 2, 6 | `/tasks` | `tasks` | `Not started` | 4-quadrant DnD synced to canonical task priority/status |
| E24 | Academic research assistant | 17 | 8, 36, 37, 45 | `/library` | `research_references` | `Not started` | Crossref/OpenAlex metadata, DOI deduplication, BibTeX/RIS export, no invented citations |
| E25 | Advanced data import & export | 17 | 12, 13, 16, 27, 46 | `/settings`, `/offline` | `import_export_jobs` | `Not started` | Versioned JSON/CSV/MD/ICS round-trip, dry-run validation, excludes credentials |
| E26 | Multilingual UI & AI assistance | 19 | 7, 21, 22 | All routes | `profiles` (locale prefs) | `Not started` | EN/FR/AR RTL layouts, locale formatting, optional Tunisian Arabic tutor style |
| E27 | Low-bandwidth mode | 19 | 21, 26, 46 | All routes | `profiles` (bandwidth prefs) | `Not started` | Reduced media, text-only alternatives, throttled-network usability |
