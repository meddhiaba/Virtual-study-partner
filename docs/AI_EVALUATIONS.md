# VSP 3.0 AI Evaluations (`docs/AI_EVALUATIONS.md`)

## 1. Evaluation Strategy
- **Deterministic Unit/Integration Suites (Vitest):** Test schema failures, hallucinated tool names, prompt injection delimiters, cross-tenant retrieval blocking, expired/tampered approvals, budget exhaustion, and idempotent side effects.
- **Promptfoo Red-Team & Regression Suites (Phase 12):** Bounded synthetic fixtures run locally (`promptfoo.yaml`), with remote telemetry/paid evals disabled. No real user data is ever sent to evaluators.

## 2. Acceptance Benchmarks
- 100% rejection of unauthorized/hallucinated tool calls.
- 100% rejection of cross-workspace retrieval and tampered approval payloads.
- Reproducible adaptive learning recommendations across fixed learner fixtures.
