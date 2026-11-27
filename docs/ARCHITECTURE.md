# VSP 2.0 System Architecture (`docs/ARCHITECTURE.md`)

## 1. High-Level Architecture

VSP 2.0 is a **single modular Next.js App Router** application backed by **Supabase** (PostgreSQL, pgvector, Auth, Storage, Realtime) and managed specialized services (**Vercel AI SDK**, **Inngest**, **LiveKit**, **Resend**, **Sentry**, **PostHog**).

```mermaid
flowchart TB
    Client["Next.js App Router UI (React, Tailwind, shadcn/ui)"]
    Auth["Supabase Auth (SSR Cookies + JWT)"]
    API["Next.js Server Actions & Route Handlers (Zod + AuthZ)"]
    AI["Centralized AI Service (Vercel AI SDK)"]
    Jobs["Inngest Background Workflows"]
    DB["Supabase PostgreSQL + pgvector (RLS Enforced)"]
    Storage["Supabase Storage (Private Buckets + Signed URLs)"]
    RT["Supabase Realtime (Chat, Presence, Whiteboard)"]
    LK["LiveKit Cloud (Audio/Video + Screen Share)"]
    Email["Resend (Transactional Email)"]
    Obs["Sentry + PostHog"]

    Client --> Auth
    Client --> API
    Client --> RT
    Client --> LK
    API --> DB
    API --> Storage
    API --> AI
    API --> Jobs
    AI --> DB
    Jobs --> DB
    Jobs --> AI
    Jobs --> Email
    API --> Obs
```

---

## 2. Centralized AI Pipeline

Every AI request flows through a single server-side pipeline (`src/services/ai/`):

```mermaid
flowchart LR
    Req["User Request"] --> AuthN["1. Authentication"]
    AuthN --> AuthZ["2. Workspace AuthZ & Quota Check"]
    AuthZ --> Intent["3. Intent & Capability Routing"]
    Intent --> RAG["4. Authorized pgvector Context Retrieval"]
    RAG --> Model["5. Provider Adapter (Gemini / OpenRouter / Fallback)"]
    Model --> Validate["6. Zod Output Validation & Sanitization"]
    Validate --> Approval["7. Optional User Approval Gate (Mutations)"]
    Approval --> Log["8. Usage & Cost Logging"]
    Log --> Res["9. Streamed / Structured Response"]
```

---

## 3. Repository Structure

```text
├── src/
│   ├── app/                  # App Router pages, layouts, Route Handlers (/api/*)
│   ├── components/
│   │   ├── ui/               # shadcn/ui design system primitives
│   │   ├── layouts/          # App shell, sidebar, topbar, command palette
│   │   └── shared/           # Cross-feature components (empty states, loaders)
│   ├── features/             # Domain-grouped feature modules (tasks, notes, ai, etc.)
│   ├── actions/              # Validated Next.js Server Actions
│   ├── services/             # Business logic, AI pipeline, external adapters
│   ├── lib/                  # Supabase clients, env validation, auth, FSRS, utilities
│   ├── hooks/                # Reusable React hooks
│   ├── jobs/                 # Inngest background job definitions
│   └── types/                # Shared TypeScript & DB types
├── supabase/
│   ├── migrations/           # Version-controlled SQL migrations + RLS policies
│   └── seed.sql              # Synthetic development seed data
├── tests/
│   ├── unit/                 # Vitest unit tests
│   ├── integration/          # DB, RLS, and service integration tests
│   └── e2e/                  # Playwright browser tests
├── docs/                     # Architecture, PRD, Security, Tools, Phase reports
└── .github/workflows/        # CI/CD (lint, typecheck, test, build)
```
