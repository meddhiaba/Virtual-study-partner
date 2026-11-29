# VSP 2.0 Tools, MCP Servers, Skills & Dependency Register (`docs/TOOLS.md`)

**Status Legend:** `Not evaluated` | `Available` | `Installed` | `Used` | `Verified` | `Blocked` | `Incompatible`

---

## 1. MCP Servers

| Tool | Official URL | Setup Status | Relevant Phases | Actual Usage Evidence & Notes |
|---|---|---|---|---|
| **GitHub MCP** | https://github.com/github/github-mcp-server | `Blocked` | 0, 10, 11 | Not installed in Codex MCP registry (`gh` CLI also absent). Workaround: standard `git` CLI over HTTPS (`origin` authenticated). |
| **Context7 MCP** | https://context7.com | `Used` | 0–11 | Connected (`context7_context7`). Tested in Phase 0 (`resolve-library-id` for `next.js` returned `/vercel/next.js`). |
| **Playwright MCP / CLI** | https://playwright.dev | `Installed` | 2–11 | `npx playwright --version` returned `1.65.1`; built-in `browser` subagent also available for live UI inspection & screenshots. |
| **Supabase MCP** | https://supabase.com/docs/guides/getting-started/mcp | `Used` | 0–11 | Connected (`supabase_mcp`). Tested in Phase 0 (`list_projects` returned 2 inactive org projects). |
| **Figma MCP** | https://developers.figma.com/docs/figma-mcp-server/ | `Used` | 0, 2 | Connected (`figma_figma`). Tested in Phase 0 (`whoami` authenticated as `Med dhia ben aouiene`). |
| **Sentry MCP** | https://docs.sentry.io/product/sentry-mcp/ | `Used` | 0, 10, 11 | Connected (`sentry_sentry`). Tested in Phase 0 (`whoami` authenticated as `mohameddhiaba65@gmail.com`). |
| **Vercel Plugin** | https://vercel.com | `Blocked` | 10, 11 | Installed (`vercel-plugin`), CLI `65.15.0` installed, MCP `vercel-plugin_vercel` waiting on user sign-in. |

---

## 2. Design & Development Skills

| Skill / Tool | Source / Path | Setup Status | Relevant Phases | Notes / Compatibility |
|---|---|---|---|---|
| **Impeccable Skill** | `~/.gemini/config/skills/impeccable/SKILL.md` | `Used` | 0, 2–11 | Read & applied for visual audits, WCAG 2.2 AA, and Operate/Persuade surface quality. |
| **Emil Kowalski `animate` Skill** | `~/.gemini/config/skills/animate/SKILL.md` | `Used` | 0, 2–9 | Read & applied for purposeful motion, reduced-motion gating, and GPU-only properties. |
| **Software Architecture Skill** | `~/.gemini/config/skills/software-architecture/SKILL.md` | `Used` | 0–11 | Read & applied for clean DDD boundaries, early returns, and library-first design. |
| **Taste Skill** | Approved design skill | `Not evaluated` | 2–9 | `design-taste-frontend/SKILL.md` not present in local skills dir; principles covered via Impeccable + design tokens. |
| **Gesso Design Agents** | Approved design tool | `Blocked` | 2 | Not installed in local environment; UI specs authored directly in `docs/DESIGN_SYSTEM.md`. |
| **Claude-Mem** | Persistent memory tool | `Incompatible` | 0–11 | Built for Claude Code; persistence maintained instead via `AGENTS.md`, `docs/PROGRESS.md`, and `docs/phases/`. |
| **Agent Reach** | Research capability | `Available` | 0, 8 | Web search available natively via `search_web` tool. |
| **GitDiagram** | https://gitdiagram.com | `Available` | 0, 11 | Architecture diagrams authored in native Mermaid syntax (`docs/ARCHITECTURE.md`). |
| **Strix** | Security testing tool | `Not evaluated` | 11 | To be evaluated/run against local/staging build in Phase 11 if available. |
| **Free-for.dev & Awesome Free LLM APIs** | https://free-for.dev | `Available` | 5, 10 | Used to evaluate free-tier limits for Gemini, OpenRouter, Supabase, Vercel, Inngest, Resend, LiveKit. |

---

## 3. Core Architecture Libraries & Services (Planned / Verified)

| Dependency | Version / Status | License | Purpose |
|---|---|---|---|
| `next` + `react` + `react-dom` | Next.js 15/16 App Router (to install in Phase 1) | MIT | Full-stack framework, RSC, Server Actions, Route Handlers |
| `typescript` + `zod` | Strict TS + Zod | Apache-2.0 / MIT | Type safety and runtime schema validation |
| `tailwindcss` + `shadcn/ui` + `lucide-react` | Latest stable | MIT / ISC | Design system & accessible primitives |
| `@supabase/supabase-js` + `@supabase/ssr` | Latest stable | MIT | PostgreSQL, Auth, Storage, Realtime |
| `ai` + `@ai-sdk/google` | Vercel AI SDK | Apache-2.0 | Centralized streaming & structured AI |
| `motion` + `next-themes` + `sonner` | Latest stable | MIT | Animations, theming, toast notifications |
| `tiptap`, `@fullcalendar/*`, `recharts`, `@xyflow/react`, `@excalidraw/excalidraw`, `@dnd-kit/*`, `pdfjs-dist`, `ts-fsrs` | To verify in Phases 3–8 | MIT / Apache-2.0 | Domain-specific rich editors & visualizations |
| `vitest`, `@testing-library/react`, `@playwright/test` | To install in Phase 1–2 | MIT | Unit, integration, and E2E testing |


## Phase 12 design validation (2026-11-28)

- Read installed Next.js 16.4.6 CSS, layouts/pages, and server/client-component guides before implementation.
- Applied the Sites skill's design and local-preview guidance to the existing repository; no Sites registration or publication.
- Used existing Tailwind, Lucide, Motion, next-themes, and Playwright. No runtime dependencies or image assets added.
- Used Prettier 3.6.2 via npm exec for formatting only; package manifests and lockfile unchanged.
- Playwright ran against a production server on port 3107 with `VSP_E2E_PORT=3107`, leaving the unrelated service on port 3000 alone. The test runner stopped its server after completion.
- Browser evidence: screenshots in ignored `test-results/`; 10/10 browser checks passed. Unit suite: 18/18. Typecheck, lint, and production build passed.
