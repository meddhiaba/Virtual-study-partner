# VSP 3.0 Memory & Privacy (`docs/MEMORY_AND_PRIVACY.md`)

## 1. Separation of Concerns
- **User/Workspace Long-Term Memory (`memory_items`, `memory_provenance`):** Opt-in facts, study preferences, and goals explicitly saved or approved by the user.
- **Distinct from Dev Context & Chat History:** Never mixed with `Claude-Mem` or raw `ai_messages`.

## 2. Controls & Deletion Propagation
- **Controls:** View, edit, delete, export (JSON), set `expires_at`, or disable memory collection per workspace.
- **Privacy Guardrails:** Never infer sensitive traits for profiling or silently store secrets/tokens.
- **Deletion Propagation:** Deleting a `memory_item` or `knowledge_source` immediately removes/invalidates derived chunks, embeddings, and retrieval cache entries.
