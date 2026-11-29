# VSP 4.0 Product Requirements Document (`docs/PRD.md`)

**Product Name:** Virtual Study Partner 4.0 (VSP 4.0)  
**Slogan:** *Plan smarter. Learn faster. Achieve more.*  
**Target Personas:** Students, Professionals, Freelancers, Independent Learners, Collaborative Teams.  
**Scope Boundary:** Responsive desktop/mobile web and installable PWA only (native iOS/Android deferred).

---

## 1. Vision & Closed-Loop Architecture
VSP 4.0 transforms VSP into a **closed-loop learning and productivity workspace**:
**capture → plan → execute → assess → analyze → adapt**

It preserves all **47 V3 functional requirements** (27 original + 9 V2 + 11 V3) and adds **27 competitor-inspired enhancements (`E01`–`E27`)** for **74 tracked requirements** across **21 phases (0–20)**. Modules share unified entities (documents, notes, courses, tasks, calendar events, assessments, mastery estimates) rather than duplicating parallel silos.

## 2. Retained V3 Scope (1–47)
- **Module A — Productivity (1–6):** Smart dashboard, Task management (list + Kanban), Calendar & smart planner, Pomodoro & focus mode, Habit tracker, Goal management.
- **Module B — AI Intelligence (7–11):** Advanced AI assistant, AI document assistant (RAG), AI study planner, AI quiz & flashcard generator, AI productivity coach.
- **Module C — Knowledge & Learning (12–16):** Advanced notes editor, Spaced repetition (FSRS), Course management, Interactive quizzes, Personal document library.
- **Module D — Collaboration (17–20):** Study groups, Real-time messaging, Video meetings (LiveKit), Resource sharing.
- **Module E — Platform Experience (21–27):** Complete UI/UX redesign, Light/dark modes, Smart notifications, Productivity analytics, Gamification, Progressive Web App, External integrations.
- **Module F — Advanced Functionalities (28–36):** AI mind maps & knowledge graphs, Collaborative whiteboard, PDF tools & utilities, Natural-language calendar & task management, GitHub repository visualization, AI educational video generation, AI flowchart & diagram generation, Voice-enabled AI assistant, AI web research & learning resources.
- **Module G — Agentic Intelligence & Automation (37–47):** Autonomous AI agents, Visual workflow automation, Long-term AI memory, Adaptive learning, AI second brain, AI meeting assistant, Multi-agent collaboration, Integration marketplace, Personal AI knowledge base, Advanced offline mode, AI workspace builder.

## 3. V4 Enhancements — Module H (`E01`–`E27`)
- **Learning Studio (Phase 15):**
  - `E01` AI podcast generator (cited script, licensed TTS/audio synthesis, chapters, speed control)
  - `E02` Live lecture transcription (explicit consent, recording indicator, chunked/streaming STT, timestamps)
  - `E03` AI presentation generator (source-grounded outline, editable slides, speaker notes, PPTX/PDF export)
  - `E04` AI cheat sheet generator (definitions, formulas, safe math, print/PDF & editable notes)
  - `E05` PDF highlighting & annotation (page anchors, highlights, comments, bookmarks, note/flashcard links)
  - `E06` Socratic tutoring mode (hint-first, guiding questions, adjustable difficulty, reveal control)
  - `E07` Homework scanning (browser upload/crop/rotate, OCR/vision extraction, editable text, guided help)
  - `E08` AI essay evaluation (configurable rubric, cited excerpts, formative feedback, challenge/edit rubric)
- **Academic Management & Adaptive Assessment (Phase 16):**
  - `E09` Semester & academic management (terms, modules, exams, credits, optional attendance; hideable for professionals)
  - `E10` Grade, coefficient & GPA calculator (`/20`, `/4`, weighted averages, what-if, explicit conversion rules)
  - `E11` Automatic timetable scanning (screenshot/PDF → conflict-aware editable preview → undoable import)
  - `E12` Timed examination simulator (mock exams, persistent timer, auto-save, resume, mistake categories)
  - `E13` AI oral examinations (spoken or typed, follow-ups, transcript review, rubric feedback)
  - `E14` Topic mastery tracking (evidence-driven mastery & confidence, insufficient-evidence state, planner link)
- **Intelligent Scheduling & Knowledge Workflow (Phase 17):**
  - `E15` Automatic calendar rescheduling (deterministic constraint-aware solver, pinned events, diff preview, undo)
  - `E22` Bidirectional note linking (backlinks, autocomplete, broken links, permission-filtered graph)
  - `E23` Eisenhower priority matrix (4-quadrant DnD synced to existing task priority/status)
  - `E24` Academic research assistant (Crossref/OpenAlex metadata, DOI deduplication, BibTeX/RIS export, no fabricated citations)
  - `E25` Advanced data import & export (versioned JSON/CSV/Markdown/ICS/flashcards, dry-run validation)
- **Virtual Study Campus (Phase 18):**
  - `E16` Virtual focus rooms (opt-in rooms, synced timers, quiet mode, optional LiveKit audio/video)
  - `E17` Accountability partners (mutual consent, shared commitments, check-ins, block/report/unmatch)
  - `E18` Multiplayer quizzes (join codes, server-authoritative timing/scoring, reconnect, leaderboard)
  - `E19` Public flashcard library (opt-in publish, fork with attribution, license, moderation/report)
  - `E20` University communities (institution/course groups, moderation roles, report/block, isolated private groups)
  - `E21` Group learning challenges (opt-in goals, validated events, privacy-friendly leaderboards)
- **Inclusive Web Experience (Phase 19):**
  - `E26` Multilingual interface & AI assistance (English, French, Arabic RTL, locale formatting, optional Tunisian Arabic tutor style)
  - `E27` Low-bandwidth mode (reduced media, lazy loading, text-only alternatives, resumable uploads, reduced motion)
