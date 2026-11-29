# VSP 3.0 Offline Sync & PWA (`docs/OFFLINE_SYNC.md`)

## 1. Scope & Honesty Boundary
- **Supported Offline:** Opt-in cached notes, tasks, flashcard decks/reviews, and course summaries.
- **Online-Only (Explicitly Labeled):** AI chat/agents, live meetings, web research, and OAuth connector sync.

## 2. Storage & Conflict Resolution
- **Partitioned IndexedDB (`idb`):** Keyed by `user_id:workspace_id` so multi-account/workspace data never mixes.
- **Mutation Outbox (`sync_mutations`):** Queues offline writes with `client_mutation_id` (idempotency key) and `base_version`. Reconnect re-validates session and workspace membership; stale or revoked mutations are rejected with clear conflict UI.
- **Collaborative CRDTs:** `yjs` + `y-indexeddb` evaluated in Phase 14 for collaborative notes/whiteboards over authenticated transport.
- **Logout Cleanup:** Signing out clears all user-scoped IndexedDB stores and outboxes.
