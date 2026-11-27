# VSP 2.0 Product Requirements Document (`docs/PRD.md`)

**Product Name:** Virtual Study Partner 2.0 (VSP 2.0)  
**Slogan:** *Plan smarter. Learn faster. Achieve more.*  
**Target Personas:** Students, Professionals, Freelancers, Independent Learners, Collaborative Teams.

---

## 1. Vision & Core Architecture

VSP 2.0 transforms VSP 1.0 into a unified, workspace-based intelligent productivity, learning, and collaboration SaaS platform. Every module is interconnected through a shared workspace model (Personal & Shared Workspaces) with strict Row-Level Security (RLS) and centralized, cost-controlled AI intelligence.

### Onboarding & Personas
During onboarding, users select their primary usage profile:
- **Student** (courses, flashcards, quizzes, study planner, focus mode)
- **Professional** (tasks, projects, calendar, goals, meetings, analytics)
- **Personal** (habits, goals, notes, daily planner)
- **Independent Learner** (courses, notes, spaced repetition, AI research, mind maps)
- **Team** (shared workspaces, study groups, messaging, whiteboards, LiveKit meetings)

Users can enable/hide modules and customize their dashboard widgets at any time.

---

## 2. Complete 36-Functionality Scope

### Module A — Productivity
1. **Smart Dashboard:** Customizable widgets (greeting, daily priorities, upcoming events, task completion, active goals, habit progress, focus stats, quick notes, learning progress, AI recommendations, recent activity) backed by real user data, reorderable and hideable.
2. **Task Management:** Projects, subtasks, priorities, labels, recurring tasks, reminders, filters, list view, and drag-and-drop Kanban board (`@dnd-kit`).
3. **Calendar & Smart Planner:** Daily, weekly, monthly views (`FullCalendar`), drag-and-drop events, task deadlines, recurring events, timezone handling, and schedule conflict detection.
4. **Pomodoro & Focus Mode:** Configurable focus/break timers, persistent sessions, session history linked to projects/courses/tasks, daily goals, distraction-free mode.
5. **Habit Tracker:** Recurring habits, schedules, daily completion, streaks, activity heatmaps, progress reports.
6. **Goal Management:** Personal/academic/professional goals, milestones, deadlines, linked tasks, and measurable progress.

### Module B — AI Intelligence
7. **Advanced AI Assistant:** Streaming responses (Vercel AI SDK), persistent conversations, context attachments, Markdown & code blocks, conversation search, model selection.
8. **AI Document Assistant:** Summarization, semantic search (`pgvector`), Q&A with page/section citations.
9. **AI Study Planner:** Generates realistic revision plans from courses, available time, deadlines, priorities, and learning objectives (with user approval before creating tasks/events).
10. **AI Quiz & Flashcard Generator:** Generates editable flashcards and quizzes from notes, courses, documents, or prompts.
11. **AI Productivity Coach:** Analyzes real user activity, identifies stalled/unfinished goals, generates weekly productivity summaries and actionable recommendations.

### Module C — Knowledge & Learning
12. **Advanced Notes Editor:** Rich-text editing (`Tiptap`), autosave, Markdown support, tables, images, code blocks, tags, folders, and search.
13. **Spaced Repetition:** FSRS algorithm (`ts-fsrs`) for scheduled reviews, difficulty ratings, review history, due counts, and retention statistics.
14. **Course Management:** Courses, subjects, chapters, resources, assignments (auto-synced to calendar), learning objectives, completion tracking.
15. **Interactive Quizzes:** Multiple-choice, true/false, short-answer questions, scoring, explanations, attempt history.
16. **Personal Document Library:** Folders, private uploads (Supabase Storage), signed-URL downloads, previews, metadata, tags, search, controlled sharing.

### Module D — Collaboration
17. **Study Groups:** Private/public groups, invitations, membership management, RBAC (`owner`, `admin`, `member`, `viewer`), shared workspaces.
18. **Real-Time Messaging:** Direct messages, group conversations, message history, unread counts, typing indicators, attachments (Supabase Realtime).
19. **Video Meetings:** LiveKit audio/video, screen sharing, meeting links, participant controls, server-signed room tokens.
20. **Resource Sharing:** Explicit permission-based sharing of notes, documents, flashcards, quizzes, and boards.

### Module E — Platform Experience
21. **Complete UI/UX Redesign:** Coherent, responsive SaaS interface (`shadcn/ui` + Tailwind CSS + Lucide + Motion).
22. **Light & Dark Modes:** Light, dark, and system themes with persistent preferences (`next-themes`).
23. **Smart Notifications:** In-app notification center, reminders, preferences, Web Push, optional Resend email delivery.
24. **Productivity Analytics:** Focus time, task completion, goal progress, habit consistency, course progress, learning performance (`Recharts`).
25. **Gamification:** Optional XP, achievements, badges, levels, milestones, challenges computed server-side from verified activity.
26. **Progressive Web App (PWA):** Installable manifest, service worker, offline indicator, safe offline support.
27. **External Integrations:** Google Calendar OAuth sync, ICS import/export, extensible adapters for Google Drive, Microsoft Outlook, and GitHub.

### Module F — Advanced Functionalities
28. **AI Mind Maps & Knowledge Graphs:** Interactive `React Flow` graphs generated from notes/documents/courses, editable, persistent, exportable.
29. **Collaborative Whiteboard:** `Excalidraw` integration with saved boards and real-time multi-user sync via Supabase Realtime.
30. **PDF Tools & Document Utilities:** PDF viewing (`PDF.js`), merging, splitting, page reordering, text extraction, metadata, clear limits.
31. **Natural-Language Calendar & Task Management:** Parse natural-language commands into proposed tasks/events, validate dates/timezones/conflicts, require user approval before execution.
32. **GitHub Repository Visualization:** Authorized repo analysis (public or OAuth-authorized private), directory tree, dependency mapping, architecture diagrams (static analysis only, never executing untrusted code).
33. **AI Educational Video Generation:** Script, scenes, diagrams, narration, subtitles rendered asynchronously via background jobs (slide-based first).
34. **AI Flowchart & Diagram Generation:** Editable Mermaid or React Flow diagrams (flowcharts, mind maps, sequence, architecture) with syntax validation and sanitization.
35. **Voice-Enabled AI Assistant:** Push-to-talk, speech-to-text, text-to-speech, transcription with explicit microphone permission.
36. **AI Web Research & Learning Resources:** Authorized web search, source discovery, cited summaries distinguishing retrieved facts from model synthesis.

---

## 3. Non-Functional Requirements
- **Security:** Supabase Auth, RLS on all workspace/user tables, Zod validation on all inputs, signed Storage URLs, SSRF protection, rate limiting, no secrets in client/logs.
- **Accessibility:** Target WCAG 2.2 AA, keyboard navigation, `prefers-reduced-motion`, light/dark contrast.
- **Responsiveness:** Verified at `375px`, `768px`, `1024px`, `1440px`, `1920px`.
- **Testing:** Vitest unit tests (>=80% on critical domain logic), Supabase RLS/integration tests, Playwright E2E tests.
