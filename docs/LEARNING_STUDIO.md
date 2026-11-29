# VSP 4.0 Learning Studio (`docs/LEARNING_STUDIO.md`)

**Route:** `/studio` | **API:** `POST /api/studio/pptx` | **Migration:** `supabase/migrations/0012_learning_studio_rls.sql`

## Implemented Capabilities (`E01`–`E08`)
- **Common Artifact Pipeline (`src/services/learning-studio/artifact-pipeline.ts`):** SHA-256 content hashing scoped by `workspace_id`, `user_id`, `artifact_type`, `prompt_version`, `model_id`, and `locale`.
- **E01 AI Podcast Generator:** 1- or 2-speaker cited dialogue, chapter markers, explicit voice-cloning consent gate, and explicit `blocked` status when licensed TTS credentials are unavailable.
- **E02 Live Lecture Transcription:** Consent-gated recording state machine (`idle -> recording -> paused -> stopped`), ordered timestamped segments, and low-confidence uncertainty indicators.
- **E03 AI Presentation Generator:** Source-grounded slides, speaker notes, citations, and real `.pptx` binary export via `pptxgenjs@4.0.1`.
- **E04 AI Cheat Sheet Generator:** Structured definitions, formulas, key distinctions, and print/PDF export.
- **E05 PDF Highlighting & Annotation:** Page-level highlights, comments, and bookmarks persisted per page (`pdf_annotations` RLS schema + local fallback).
- **E06 Socratic Tutoring Mode:** Hint-first guiding questions, difficulty levels, and explicit answer-reveal control.
- **E07 Homework Scanning:** Rotation/crop controls, illegible content warnings, honest `blocked` OCR notice when vision API is unconfigured, and direct handoff to Socratic tutoring.
- **E08 AI Essay Evaluation:** Editable rubric criteria, cited excerpts, revision suggestions, and explicit `"Formative AI Estimate — Not an Official Grade"` labeling.
