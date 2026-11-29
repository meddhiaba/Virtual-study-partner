# VSP 3.0 Security Architecture & Audit (`docs/SECURITY.md`)

## 1. V1 & V2 Baseline Controls
- All 10 V1 findings (`AUD-01`..`AUD-10`) remain remediated via Supabase Auth, PostgreSQL RLS, private Storage signed URLs, Zod validation, SSRF URL guards, and server-side LiveKit tokens.
- `SUPABASE_SERVICE_ROLE_KEY`, AI provider keys, and OAuth client secrets are strictly server-only.

## 2. V3 Agentic, Workflow, Memory, Meeting, Offline & Connector Controls
1. **Central Typed Tool Registry:** Every agent tool declares Zod input/output schemas, capability ID, risk level (`read`, `low_write`, `high_write`), required scopes, cost estimate, and timeout. Runtime agents have **zero** access to shell execution, raw SQL, arbitrary URLs, or development MCP credentials.
2. **Payload-Bound Approvals:** High-risk mutations (external messages, sharing, connector writes, destructive edits, paid actions) pause the run (`waiting_approval`) and issue an approval record bound to the exact action payload hash and expiry timestamp. Editing the payload invalidates approval and requires re-approval.
3. **Budgets, Recursion & Kill Switch:** Per-run and per-user limits on steps, tokens, elapsed time, fan-out depth, and concurrent jobs. Zero paid budget by default. Workspace-level emergency kill switch halts all automations immediately.
4. **Principal-Filtered Retrieval & Memory:** Personal KB (`pgvector` + lexical) and Long-Term Memory filter by `auth.uid()` and current `workspace_members` role before returning text. Deleting a source or memory item invalidates derived chunks/embeddings.
5. **Meeting Consent Gate:** Audio/video transcription and AI summarization cannot start until participant consent is recorded in `meeting_consents`. Users can stop recording and delete transcripts/summaries at any time.
6. **Integration Marketplace Security:** OAuth state/PKCE verification, least-privilege scopes, server-only token storage, webhook signature verification, and immediate token revocation on disconnect.
7. **Offline Cache Isolation:** IndexedDB caches and mutation outboxes are partitioned by `user_id` + `workspace_id`, cleared on logout, and re-authorized on reconnect (rejecting stale or revoked permissions).
8. **AI Workspace Builder:** Translates natural language into a versioned JSON blueprint validated by Zod; never generates or executes arbitrary code.
