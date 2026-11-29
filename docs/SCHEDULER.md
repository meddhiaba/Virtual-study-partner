# VSP 4.0 Intelligent Scheduler & Knowledge Graph (`docs/SCHEDULER.md`)

**Routes:** `/schedule-inbox`, `/library` | **Migration:** `supabase/migrations/0014_scheduler_knowledge_research_rls.sql`

- **E15 Automatic Calendar Rescheduling:** Deterministic constraint-aware solver (`proposeConstraintAwareSchedule`) respecting pinned events, sleep/rest bounds, and task dependencies; previews diffs, supports undo, and reports unschedulable workloads.
- **E22 Bidirectional Note Linking:** Resolves `[[Wikilinks]]` and backlinks across authorized notes only, preventing private title leaks.
- **E23 Eisenhower Priority Matrix:** 4-quadrant view mapped directly to canonical task priority.
- **E24 Academic Research Assistant:** Deduplicates DOI/OpenAlex-verified references, labels access status, exports BibTeX, and rejects identifier-less citations.
- **E25 Advanced Data Import/Export:** Versioned `vsp-4.0` JSON dry-run validation excluding credentials.
