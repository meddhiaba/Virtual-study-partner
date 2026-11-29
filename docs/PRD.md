# VSP 3.0 Product Requirements Document (`docs/PRD.md`)

**Product Name:** Virtual Study Partner 3.0 (VSP 3.0)  
**Slogan:** *Plan smarter. Learn faster. Achieve more.*  
**Target Personas:** Students, Professionals, Freelancers, Independent Learners, Collaborative Teams.  
**Scope Boundary:** Responsive desktop/mobile web and installable PWA only (native iOS/Android deferred).

---

## 1. Vision & Core Architecture
VSP 3.0 extends the 36 V2 productivity, learning, and collaboration features with **11 V3 agentic intelligence and automation capabilities** (47 total features across Phases 0–15). VSP becomes an agentic, connected workspace capable of planning, learning, and executing authorized workflows with durable execution, human-in-the-loop approvals, and strict multi-tenant isolation.

## 2. Complete 47-Functionality Scope
- **Module A — Productivity (1–6):** Smart dashboard, Task management (list + Kanban), Calendar & smart planner, Pomodoro & focus mode, Habit tracker, Goal management.
- **Module B — AI Intelligence (7–11):** Advanced AI assistant, AI document assistant (RAG), AI study planner, AI quiz & flashcard generator, AI productivity coach.
- **Module C — Knowledge & Learning (12–16):** Advanced notes editor, Spaced repetition (FSRS), Course management, Interactive quizzes, Personal document library.
- **Module D — Collaboration (17–20):** Study groups, Real-time messaging, Video meetings (LiveKit), Resource sharing.
- **Module E — Platform Experience (21–27):** Complete UI/UX redesign, Light/dark modes, Smart notifications, Productivity analytics, Gamification, Progressive Web App, External integrations (Google Calendar, ICS).
- **Module F — Advanced Functionalities (28–36):** AI mind maps & knowledge graphs, Collaborative whiteboard, PDF tools & utilities, Natural-language calendar & task management, GitHub repository visualization, AI educational video generation, AI flowchart & diagram generation, Voice-enabled AI assistant, AI web research & learning resources.
- **Module G — Agentic Intelligence & Automation (37–47, V3):**
  - **37. Autonomous AI Agents:** Specialized research, study, planning, productivity, and knowledge agents with typed tools, permission scopes, budgets, step/time limits, pause/cancel, and approval gates.
  - **38. Visual Workflow Automation:** React Flow DAG designer (trigger, condition, action, delay, approval nodes), versioning, dry-run validation, Inngest durable execution, execution history.
  - **39. Long-Term AI Memory:** Opt-in user/workspace-scoped facts/preferences with provenance, timestamps, expiry, view/edit/delete/export/disable controls, and deletion propagation.
  - **40. Adaptive Learning:** FSRS + transparent mastery heuristic for difficulty/topic recommendations with explanations and manual overrides.
  - **41. AI Second Brain:** Daily capture inbox, backlinks, editable suggested knowledge links (inferred vs approved), source-grounded summaries.
  - **42. AI Meeting Assistant:** Consent-gated recording/transcription, timestamped transcripts, summaries, decisions, proposed action items with user review, and manual transcript fallback.
  - **43. Multi-Agent Collaboration:** Bounded supervisor delegating narrowly scoped subtasks to specialist agents with persisted handoffs and no privilege expansion.
  - **44. Integration Marketplace:** First-party connector catalog (Google Calendar, GitHub, extensible adapters), scopes, sync health, disconnect/revoke, webhook validation.
  - **45. Personal AI Knowledge Base:** Persistent collections, ingestion status, hybrid lexical/vector retrieval, citations, versioning, re-indexing, deletion propagation.
  - **46. Advanced Offline Mode:** Opt-in IndexedDB cache, partitioned mutation outbox, Yjs/y-indexeddb evaluation for collaborative editing, conflict resolution, logout cleanup.
  - **47. AI Workspace Builder:** Natural-language to validated workspace blueprint (modules, dashboard, projects/tasks, courses, goals, habits, workflows) with visual preview, diff, confirmation, and undo.
