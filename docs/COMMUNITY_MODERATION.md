# VSP 4.0 Virtual Study Campus & Moderation (`docs/COMMUNITY_MODERATION.md`)

**Route:** `/campus` | **Migration:** `supabase/migrations/0015_virtual_study_campus_rls.sql`

- **E16 Virtual Focus Rooms:** Opt-in quiet rooms with synced timer state and no forced cameras.
- **E17 Accountability Partners:** Mutual consent required; instant revocation/blocking supported.
- **E18 Multiplayer Quizzes:** Server-authoritative idempotent scoring prevents duplicate submissions.
- **E19 Public Flashcard Library:** Opt-in publication with license & attribution; private decks excluded; forked decks reset review history.
- **E20 University Communities:** Moderation roles, `community_reports` queue, and isolated private groups.
- **E21 Group Learning Challenges:** Idempotent `challenge_events` (`UNIQUE (challenge_id, user_id, event_key)`) and opt-out support.
