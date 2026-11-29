# VSP 3.0 Feature Matrix (`docs/FEATURE_MATRIX.md`)

**Status Legend:** `Not started` | `In progress` | `Implemented` | `Verified` | `Blocked` | `Deferred with justification`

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
| 21 | Complete UI/UX redesign | 2 | All routes | — | E2E (10/10) | `Verified` | Phase 12 design refresh preserved |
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
| 37 | Autonomous AI agents | 12 | `/agents` | `agent_definitions`, `agent_runs`, `agent_steps`, `agent_tool_grants`, `action_approvals`, `run_events` | Unit (`agents-and-workflows.test.ts`) | `Verified` | Typed tool registry, budgets, kill switch, payload-bound approvals |
| 38 | Visual workflow automation | 12 | `/workflows`, `/api/inngest` | `workflow_definitions`, `workflow_versions`, `workflow_runs`, `workflow_step_runs`, `trigger_subscriptions`, `idempotency_records` | Unit (`agents-and-workflows.test.ts`) | `Verified` | React Flow DAG, cycle guard, Inngest 4.27.0 durable execution |
| 39 | Long-term AI memory | 11 | `/memory` | `memory_items`, `memory_provenance` | Unit (`personal-intelligence.test.ts`) | `Verified` | Opt-in, secret guard, provenance, expiry, export & deletion |
| 40 | Adaptive learning | 11 | `/adaptive` | `learning_objectives`, `mastery_estimates`, `learning_recommendations` | Unit (`personal-intelligence.test.ts`) | `Verified` | FSRS + transparent mastery heuristic + manual override |
| 41 | AI second brain | 11 | `/brain` | `knowledge_links` | Unit (`personal-intelligence.test.ts`) | `Verified` | Capture inbox, inferred vs user-approved links |
| 42 | AI meeting assistant | 13 | `/meetings` | `meeting_consents`, `transcripts`, `transcript_segments`, `meeting_summaries` | Unit (`connectors-and-meetings.test.ts`) | `Verified` | Consent gate, timestamped segments, action proposals, manual fallback |
| 43 | Multi-agent collaboration | 12 | `/agents` | `agent_runs`, `agent_steps` | Unit (`agents-and-workflows.test.ts`) | `Verified` | Bounded supervisor delegation & scope intersection |
| 44 | Integration marketplace | 13 | `/integrations` | `connector_catalog`, `connector_accounts`, `connector_sync_state` | Unit (`connectors-and-meetings.test.ts`) | `Verified` | First-party catalog, OAuth state check, revoke & env-required handling |
| 45 | Personal AI knowledge base | 11 | `/knowledge` | `knowledge_collections`, `knowledge_sources` | Unit (`personal-intelligence.test.ts`) | `Verified` | Deduplication, scoped retrieval, citations, deletion propagation |
| 46 | Advanced offline mode | 14 | `/offline`, AppShell | `sync_mutations` | Unit (`offline-and-builder.test.ts`) | `Verified` | Partitioned outbox, Yjs CRDT merge, conflict & revocation guards |
| 47 | AI workspace builder | 14 | `/builder` | `workspace_templates`, `workspace_blueprints` | Unit (`offline-and-builder.test.ts`) | `Verified` | NL → validated JSON blueprint, preview, undo, code-injection guard |
