# VSP 4.0 Security Architecture & Audit (`docs/SECURITY.md`)

## 1. V1–V3 Baseline Controls
- All V1 findings (`AUD-01`..`AUD-10`) and V3 controls remain enforced: Supabase Auth, PostgreSQL RLS on all private/workspace tables, private Storage signed URLs, Zod validation, SSRF guards, central typed tool registry, payload-bound approvals, run budgets & kill switch, principal-filtered KB/memory, meeting consent gates, OAuth state/PKCE, and partitioned IndexedDB caches.
- `SUPABASE_SERVICE_ROLE_KEY`, AI provider keys, and OAuth secrets remain strictly server-only.

## 2. V4 Security & Privacy Controls (`E01`–`E27`)
1. **Artifact & Media Pipeline (`E01`–`E08`):** Cache keys include `workspace_id`, `user_id`, content hash, prompt/model version, and locale—never sharing private cached outputs across users. Voice cloning without explicit consent is prohibited. Recording/transcription requires explicit consent and visible state. Private homework images are never sent to unapproved external endpoints.
2. **Academic & Assessment Integrity (`E09`–`E14`):** Timed exam deadlines and scoring are server-authoritative and idempotent. Formative AI grades and mastery estimates are clearly labeled as non-official.
3. **Scheduler & Research (`E15`, `E22`–`E25`):** Constraint-aware rescheduling never silently moves pinned events or overwrites external calendars; approval is required unless a bounded rule is explicitly authorized. Backlinks filter private titles by principal permissions. Research references validate DOIs/identifiers and never fabricate citations. Exports exclude credentials and unrelated shared data.
4. **Virtual Study Campus (`E16`–`E21`):** Focus rooms never force cameras/microphones. Accountability partners require mutual consent and support instant revocation/block/report. Multiplayer quizzes enforce server-authoritative timing and idempotent answer submission. Public flashcard decks require explicit opt-in and attribution. Communities enforce moderation roles and isolate private groups.
5. **Multilingual & Low-Bandwidth (`E26`–`E27`):** Parameterized `next-intl` catalogs prevent template injection; RTL rendering uses safe logical CSS. Low-bandwidth mode never caches sensitive private data indiscriminately.
