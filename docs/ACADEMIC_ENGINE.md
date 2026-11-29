# VSP 4.0 Academic & Examination Engine (`docs/ACADEMIC_ENGINE.md`)

**Routes:** `/academics`, `/exams` | **Migration:** `supabase/migrations/0013_academics_and_exams_rls.sql`

- **E09 Semester & Academic Management:** Terms, modules, credits, and a one-click professional-mode hide toggle.
- **E10 Grade, Coefficient & GPA Calculator:** Deterministic weighted average (`/20`, `/4`), retake replacement, missing-grade exclusion, step-by-step formula breakdown, and explicit predicted vs official labels.
- **E11 Automatic Timetable Scanning:** Parses timetable entries, deduplicates, flags ambiguous rooms/days and calendar conflicts, and requires explicit confirmation with undo support.
- **E12 Timed Examination Simulator:** Persistent timer/answers across reloads, idempotent submission scoring, mistake categories, and explicit self-practice labeling.
- **E13 AI Oral Examinations:** Spoken (with mic consent) or equivalent typed response mode, follow-up prompts, and transcript log.
- **E14 Topic Mastery Tracking:** Evidence-driven mastery (`insufficient_evidence` when `< 3` samples), persistent manual overrides, and weak-topic prioritization.
