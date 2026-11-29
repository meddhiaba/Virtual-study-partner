# VSP 3.0 System Architecture (`docs/ARCHITECTURE.md`)

## 1. High-Level Architecture

VSP 3.0 extends the modular **Next.js 16 App Router** + **Supabase** architecture with **Inngest durable execution**, a **central typed tool registry**, **personal knowledge & memory**, **consent-gated meeting intelligence**, **integration connectors**, and **partitioned offline sync**.

```mermaid
flowchart TB
    Client["Next.js App Router UI + PWA / IndexedDB Outbox / Yjs"]
    Auth["Supabase Auth (SSR Cookies + JWT)"]
    API["Server Actions & Route Handlers (Zod + AuthZ)"]
    AI["Centralized AI Pipeline (Vercel AI SDK + Tool Registry)"]
    Agents["Bounded Agent & Multi-Agent Supervisor"]
    Inngest["Inngest Durable Workflows & Scheduled Triggers"]
    DB["Supabase PostgreSQL + pgvector (RLS Enforced)"]
    Storage["Supabase Storage (Private Buckets + Signed URLs)"]
    RT["Supabase Realtime (Chat, Presence, Whiteboard)"]
    LK["LiveKit Cloud (Audio/Video + Consent-Gated Transcription)"]
    Connectors["Integration Marketplace (Google Calendar, GitHub, ICS)"]
    Obs["Sentry + PostHog + Promptfoo Evals"]

    Client --> Auth
    Client --> API
    Client --> RT
    Client --> LK
    API --> DB
    API --> Storage
    API --> AI
    API --> Inngest
    API --> Connectors
    AI --> Agents
    Agents --> Inngest
    Inngest --> DB
    Inngest --> AI
    API --> Obs
```

## 2. V3 Agent & Workflow Execution Pipeline
```mermaid
flowchart LR
    Trigger["User / Event Trigger"] --> AuthN["1. Authenticate & Resolve Principal"]
    AuthN --> Grant["2. Validate Saved Grant & Kill Switch"]
    Grant --> Run["3. Create Durable Run + Budget Counter"]
    Run --> Context["4. Load Permission-Filtered KB & Memory"]
    Context --> Step["5. Execute Bounded Typed Tool Step"]
    Step --> Gate{"High-Risk Mutation?"}
    Gate -- Yes --> Approve["6. Pause for Payload-Bound Approval"]
    Approve --> Commit["7. Commit Idempotent Effect"]
    Gate -- No --> Commit
    Commit --> Audit["8. Persist Run Events & Audit Trail"]
```

## 3. Repository Structure
- `src/app/` — App Router pages, layouts, and `/api/*` Route Handlers (including `/api/inngest`, `/api/v3/*`).
- `src/components/{ui,layouts,shared,landing}/` — Design system primitives and AppShell.
- `src/features/` — Domain modules (V2 productivity/learning/collab + V3 `agents`, `workflows`, `memory`, `knowledge-base`, `adaptive-learning`, `meetings`, `connectors`, `offline-sync`, `workspace-builder`).
- `src/actions/` — Zod-validated Server Actions.
- `src/services/` — Server-only business logic, `ai/`, `agents/`, `workflows/`, `connectors/`, `meetings/`.
- `src/lib/` — Supabase clients, env validation, FSRS, Yjs/IndexedDB helpers, security guards.
- `src/jobs/` — Inngest durable functions.
- `supabase/migrations/` — Version-controlled SQL migrations (`0001`–`0007` V2 + `0008`–`0011` V3) with RLS.
