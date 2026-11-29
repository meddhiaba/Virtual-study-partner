# VSP 3.0 Visual Workflow Engine (`docs/WORKFLOW_ENGINE.md`)

## 1. Graph Model (React Flow DAG)
- **Node Types:** `trigger` (manual, schedule, app_event), `condition`, `action`, `delay`, `approval`.
- **Validation Rules:** Published workflows must be a valid Directed Acyclic Graph (cycles rejected), have exactly one entry trigger, valid node schemas, and non-empty action targets.

## 2. Durable Execution (Inngest)
- Canvas edits `workflow_definitions` & immutable `workflow_versions`; `Inngest` executes `workflow_runs` and `workflow_step_runs`.
- Each step uses a deterministic step ID and `idempotency_records` key to prevent duplicate side effects across retries, duplicate webhooks, and approval resumes.
- Users can run dry-run validations, inspect `workflow_step_runs` logs, pause/cancel active runs, and disable triggers.
