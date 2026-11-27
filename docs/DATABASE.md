# VSP 2.0 Database & API Reference (`docs/DATABASE.md`)

All tables live in `public` schema with **Row-Level Security (`ENABLE ROW LEVEL SECURITY`)** enforced via `is_workspace_member(workspace_id)` and `has_workspace_role(workspace_id, roles)`.

- `0001_foundation_workspaces_rls.sql`: `profiles`, `workspaces`, `workspace_members`, `workspace_invitations`, `activity_events`, `handle_new_user()` trigger.
- `0002_productivity_modules_rls.sql`: `projects`, `goals`, `goal_milestones`, `tasks`, `subtasks`, `calendar_events`, `focus_sessions`, `habits`, `habit_logs`.
- `0003_knowledge_learning_rls.sql`: `courses`, `course_chapters`, `notes`, `documents`, `flashcard_decks`, `flashcards`, `flashcard_reviews`, `quizzes`, `quiz_questions`, `quiz_attempts`.
- `0004_ai_and_rag_rls.sql`: `document_chunks` (`vector(768)` + HNSW), `ai_conversations`, `ai_messages`, `ai_usage_logs`, `ai_quotas`, `match_document_chunks()` RPC.
- `0005_collaboration_rls.sql`: `study_groups`, `group_memberships`, `conversations`, `messages`, `meetings`, `resource_shares`, `whiteboards`.
- `0006_visual_and_jobs_rls.sql`: `knowledge_graphs`, `generated_diagrams`, `background_jobs`.
- `0007_engagement_analytics_integrations_rls.sql`: `notifications`, `push_subscriptions`, `user_achievements`, `external_integrations`.
