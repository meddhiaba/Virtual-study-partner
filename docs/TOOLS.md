# VSP 3.0 Tools, MCP Servers, Skills & Dependency Register (`docs/TOOLS.md`)

**Status Legend:** `Not evaluated` | `Available` | `Installed` | `Used` | `Verified` | `Blocked` | `Incompatible`

---

## 1. MCP Servers

| Tool | Official URL | Setup Status | Relevant Phases | Actual Usage Evidence & Notes |
|---|---|---|---|---|
| **GitHub MCP** | https://github.com/github/github-mcp-server | `Blocked` | 0, 10, 15 | Not installed in Codex MCP registry (`gh` CLI also absent). Workaround: standard `git` CLI over HTTPS (`origin` authenticated). |
| **Context7 MCP** | https://context7.com | `Used` | 0–15 | Connected (`context7_context7`). Used in V3 Phase 0 to resolve `/inngest/inngest-js`, `/yjs/yjs`, `/yjs/y-indexeddb`, `/promptfoo/promptfoo`. |
| **Playwright MCP / CLI** | https://playwright.dev | `Verified` | 2–15 | `@playwright/test 1.65.1` installed; 10/10 E2E checks passed in V2 Phase 12; built-in `browser` subagent available. |
| **Supabase MCP** | https://supabase.com/docs/guides/getting-started/mcp | `Used` | 0–15 | Connected (`supabase_mcp`). Verified in V3 Phase 0 (`list_projects` returned 2 inactive org projects `zmiqanaowoxrjabwzsba`, `jlurbdoccvbxisrietwj`). |
| **Figma MCP** | https://developers.figma.com/docs/figma-mcp-server/ | `Used` | 0, 2, 11–14 | Connected (`figma_figma`). Verified in V3 Phase 0 (`whoami` authenticated as `Med dhia ben aouiene`). |
| **Sentry MCP** | https://docs.sentry.io/product/sentry-mcp/ | `Used` | 0, 10, 15 | Connected (`sentry_sentry`). Verified in V3 Phase 0 (`whoami` authenticated as `mohameddhiaba65@gmail.com`). |
| **Vercel Plugin** | https://vercel.com | `Blocked` | 10, 15 | Installed (`vercel-plugin`), MCP `vercel-plugin_vercel` waiting on user sign-in. |
| **Postman MCP** | https://www.postman.com | `Available` | 10–15 | Connected (`postman_postman`) for API contract/collection validation when needed. |
| **Inngest MCP** | https://www.inngest.com/docs/ai-dev-tools/mcp | `Not evaluated` | 12 | Local dev server MCP to be evaluated in Phase 12 alongside `inngest` CLI/SDK. |

---

## 2. Design, Architecture & Testing Skills / Tools

| Skill / Tool | Source / Path | Setup Status | Relevant Phases | Notes / Compatibility |
|---|---|---|---|---|
| **Impeccable Skill** | `~/.gemini/config/skills/impeccable/SKILL.md` | `Used` | 0, 2–15 | Applied for visual audits and WCAG 2.2 AA compliance. |
| **Emil Kowalski `animate` Skill** | `~/.gemini/config/skills/animate/SKILL.md` | `Used` | 0, 2–14 | Applied for purposeful motion and `prefers-reduced-motion` gating. |
| **Vercel React/Next.js Best Practices** | `~/.gemini/config/skills/nextjs-app-router-patterns/SKILL.md` & `node_modules/next/dist/docs/` | `Used` | 0–15 | Read installed Next.js 16.4.6 guides and App Router patterns. |
| **Prompt Injection Defense** | `~/.gemini/config/skills/prompt-injection-defense/SKILL.md` | `Available` | 11–15 | To be applied in Phases 11–12 for untrusted RAG/web/agent inputs. |
| **Taste Skill** | Approved design skill | `Not evaluated` | 2–14 | `design-taste-frontend/SKILL.md` not in active dir; covered via Impeccable + design tokens. |
| **Gesso Design Agents** | Approved design tool | `Blocked` | 2, 11–14 | Not installed in local environment; UI specs authored in `docs/DESIGN_SYSTEM.md`. |
| **Claude-Mem** | Persistent memory tool | `Incompatible` | 0–15 | Built for Claude Code; persistence maintained via `AGENTS.md`, `docs/PROGRESS.md`, and `docs/phases/`. |
| **Agent Reach** | Research capability | `Available` | 0, 8, 11 | Web search available natively via `search_web` tool. |
| **GitDiagram** | https://gitdiagram.com | `Available` | 0, 15 | Architecture diagrams authored in native Mermaid syntax (`docs/ARCHITECTURE.md`). |
| **Strix** | Security testing tool | `Not evaluated` | 15 | To be evaluated against local/staging build in Phase 15. |
| **Free-for.dev & Awesome Free LLM APIs** | https://free-for.dev | `Available` | 5, 10 | Used to evaluate free-tier limits for Gemini, OpenRouter, Supabase, Vercel, Inngest, Resend, LiveKit. |

---

## 3. V2 & V3 Dependency Register

| Dependency | Version / Status | License | Purpose |
|---|---|---|---|
| `next` + `react` + `react-dom` | `16.4.6` / `19.3.0` (`Installed`) | MIT | Full-stack App Router, RSC, Server Actions, Route Handlers |
| `typescript` + `zod` | `^5` / `4.6.7` (`Installed`) | Apache-2.0 / MIT | Strict type safety & runtime schema validation |
| `@supabase/supabase-js` + `@supabase/ssr` | `2.119.2` / `0.12.7` (`Installed`) | MIT | PostgreSQL, Auth, Storage, Realtime |
| `ai` + `@ai-sdk/google` | `6.0.339` / `3.0.152` (`Installed`) | Apache-2.0 | Centralized AI streaming, structured outputs, tool calling |
| `@xyflow/react` + `@dnd-kit/*` + `ts-fsrs` + `pdf-lib` | `Installed` | MIT | Visual graphs, Kanban, FSRS spaced repetition, PDF utilities |
| `motion` + `next-themes` + `sonner` + `lucide-react` | `Installed` | MIT / ISC | Animations, theming, toasts, icons |
| `inngest` | `4.27.0` (`Installed` & `Used` → Phase 12) | Apache-2.0 | Durable execution for agents, workflows, and background jobs |
| `yjs` + `y-indexeddb` + `idb` | `13.6.33` / `9.0.12` / `8.0.4` (`Installed` & `Used` → Phase 14) | MIT / ISC | CRDT collaborative sync & partitioned IndexedDB offline outbox |
| `promptfoo` | `0.126.0` (`Candidate` → Phase 12) | MIT | Bounded synthetic AI quality & prompt-injection regression suites |
