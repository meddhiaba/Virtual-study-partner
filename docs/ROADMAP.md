# VSP 2.0 Implementation Roadmap (`docs/ROADMAP.md`)

| Phase | Name | Key Deliverables | Acceptance Criteria |
|---|---|---|---|
| **Phase 0** | Repository Audit & Environment Prep | Audit, PRD, Architecture, Security, Migration, Tools, AGENTS.md, `vsp-v1-baseline` tag, `develop/v2` branch | Original code preserved; docs & environment reproducible |
| **Phase 1** | Next.js Foundation | Next.js App Router, strict TS, Tailwind, shadcn/ui, Supabase clients, env validation, Auth, Workspaces & RLS SQL migrations, Vitest + GitHub Actions CI | Users register, authenticate, access isolated personal workspaces |
| **Phase 2** | Premium Frontend & Onboarding | Design tokens (`#7464E9`, `#10131C`, `#F8FAFC`), app shell, sidebar, workspace switcher, command palette, light/dark mode, onboarding, landing page, Playwright layout checks | Coherent responsive interface at 375/768/1024/1440/1920px |
| **Phase 3** | Productivity Platform | Smart Dashboard, Tasks & Kanban (`@dnd-kit`), Calendar (`FullCalendar`), Pomodoro Focus Mode, Habit Tracker, Goals & Milestones | Complete end-to-end productivity workflow with real DB state |
| **Phase 4** | Knowledge & Learning Platform | Tiptap Notes, Course Management, Document Library, PDF.js Viewer, Flashcards + FSRS (`ts-fsrs`), Interactive Quizzes | Users organize courses, notes, docs, flashcards, quizzes |
| **Phase 5** | Centralized AI Intelligence | Vercel AI SDK, Gemini/OpenRouter adapters, streaming chat, usage/quotas, RAG (`pgvector`), AI Quiz/Flashcards, Study Planner, Coach, NL Task/Calendar | Authenticated, cost-controlled AI workflows with approval gates |
| **Phase 6** | Collaboration | Study Groups, Invitations, Roles, Shared Resources, Realtime Messaging, LiveKit Video Meetings, Excalidraw Collaborative Whiteboards | Authorized multi-user collaboration with strict RLS isolation |
| **Phase 7** | Advanced Visual Intelligence | AI Mind Maps, Knowledge Graphs (`React Flow`), Mermaid Diagrams, GitHub Repo Visualization, Export | Editable, persistent, exportable visuals |
| **Phase 8** | Advanced AI Services & Utilities | PDF merge/split/reorder (`pdf-lib`), Voice Assistant (STT/TTS), AI Web Research with citations, Async Educational Video Generation | Working flows with error handling, cancellation, clear limits |
| **Phase 9** | Engagement & Analytics | Productivity & Learning Analytics (`Recharts`), Server-verified Gamification (XP/Badges), Notification Center, Inngest Reminders, Resend, PostHog, PWA | Genuine event-driven analytics, notifications, offline support |
| **Phase 10** | Integrations & Infrastructure | Google Calendar OAuth & sync, ICS import/export, Sentry, OmniRoute & free-tier LLM evaluation, Vercel preview, Docker, Backup/Restore | End-to-end integrations, documented infra & budgets |
| **Phase 11** | Production Readiness | Full test suite, WCAG 2.2 AA review, Perf & Security review, Strix assessment, Migration dry-run, Final diagrams, PR to `main` | All features verified or explicitly documented as blocked |
