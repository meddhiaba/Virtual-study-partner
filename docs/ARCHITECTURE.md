# VSP 4.0 System Architecture (`docs/ARCHITECTURE.md`)

## 1. High-Level Closed-Loop Architecture

VSP 4.0 extends the modular **Next.js 16 App Router** + **Supabase** + **Inngest** architecture into a closed-loop learning and productivity platform without introducing unnecessary microservices.

```mermaid
flowchart TB
    Client["Next.js 16 App Router + PWA + i18n (EN/FR/AR RTL) + Low-Bandwidth"]
    Auth["Supabase Auth (SSR Cookies + JWT)"]
    API["Server Actions & Route Handlers (Zod + AuthZ)"]
    AI["Centralized AI Pipeline (Vercel AI SDK + Tool Registry + Quotas)"]
    Artifacts["Common Artifact Pipeline (Podcast, Slides, Cheat Sheet, Video)"]
    Academic["Deterministic Academic & Scheduler Engine (Grades, FSRS, Constraints)"]
    Inngest["Inngest Durable Workflows & Scheduled Triggers"]
    DB["Supabase PostgreSQL + pgvector (RLS Enforced)"]
    Storage["Supabase Storage (Private Buckets + Signed URLs)"]
    RT["Supabase Realtime (Chat, Focus Rooms, Multiplayer Quizzes)"]
    LK["LiveKit Cloud (Meetings & Focus Room Audio/Video)"]

    Client --> Auth
    Client --> API
    Client --> RT
    Client --> LK
    API --> DB
    API --> Storage
    API --> AI
    API --> Artifacts
    API --> Academic
    API --> Inngest
    Artifacts --> AI
    Artifacts --> Inngest
    Academic --> DB
    Inngest --> DB
    Inngest --> AI
```

## 2. Closed-Loop Learning & Scheduling Pipeline
```mermaid
flowchart LR
    Capture["1. Capture (Document / Lecture / Homework / Note)"] --> Index["2. Single Ingestion (Chunks + pgvector + Backlinks)"]
    Index --> Studio["3. Learning Studio (Notes, Deck, Quiz, Podcast, Slides, Sheet)"]
    Studio --> Assess["4. Assess (Timed Exam, Oral Exam, Socratic Tutor, FSRS)"]
    Assess --> Mastery["5. Analyze (Deterministic Mastery Evidence + Grade Calculator)"]
    Mastery --> Plan["6. Adapt (Constraint-Aware Rescheduler + Approval Diff)"]
    Plan --> Execute["7. Execute (Focus Room / Task / Review) -> Loop"]
```

## 3. Repository Structure
- `src/app/` — App Router pages, layouts, and `/api/*` Route Handlers (including V4 `/studio`, `/academics`, `/exams`, `/campus`, `/library`, `/schedule-inbox`).
- `src/components/{ui,layouts,shared,landing}/` — Design system primitives, progressive AppShell, and RTL-aware navigation.
- `src/features/` — Domain modules (V2/V3 modules + V4 `learning-studio`, `academics`, `exams`, `scheduler`, `research`, `campus`, `i18n`).
- `src/actions/` — Zod-validated Server Actions.
- `src/services/` — Server-only business logic, deterministic engines, and provider adapters.
- `src/lib/` — Supabase clients, env validation, FSRS, Yjs/IndexedDB, i18n, security guards.
- `src/jobs/` — Inngest durable functions.
- `supabase/migrations/` — Version-controlled SQL migrations (`0001`–`0011` V3 + `0012`+ V4) with RLS.
