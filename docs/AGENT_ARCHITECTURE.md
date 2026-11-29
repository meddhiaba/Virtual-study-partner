# VSP 3.0 Agent Architecture (`docs/AGENT_ARCHITECTURE.md`)

## 1. Design Principles
- **Single Next.js Codebase:** Agents execute through `src/services/agents/` and `src/jobs/` (Inngest) rather than a separate microservice.
- **Central Typed Tool Registry (`src/services/agents/tool-registry.ts`):** Every tool defines `id`, `description`, `inputSchema` (Zod), `outputSchema` (Zod), `riskLevel` (`read` | `low_write` | `high_write`), `requiredScopes`, `estimatedCostUsd`, `timeoutMs`, and `execute`.
- **Zero Unrestricted Access:** Runtime agents have no shell execution, raw SQL, arbitrary URL fetch, or development MCP credentials.

## 2. Specialist Agents & Bounded Supervisor
- **Specialists:** `research`, `study`, `planning`, `productivity`, `knowledge`.
- **Supervisor:** Delegates narrowly scoped subtasks (`maxDepth = 2`, `maxFanOut = 4`), persists handoffs in `agent_steps`, and enforces per-run token/step/time budgets. Specialists inherit only the subset of scopes needed for their subtask.

## 3. Approval & Kill-Switch Lifecycle
1. `high_write` tools (external messages, sharing, connector writes, destructive mutations, paid ops) pause the run (`waiting_approval`) and create an `action_approvals` row bound to `payload_hash` and `expires_at`.
2. Editing a proposed payload invalidates the approval and requires re-approval.
3. Workspace emergency kill switch (`workspaces.automations_enabled = false`) immediately blocks new runs and halts active steps.
