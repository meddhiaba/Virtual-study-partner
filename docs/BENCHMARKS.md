# VSP 4.0 Competitor Benchmarks & Validation (`docs/BENCHMARKS.md`)

**Policy:** Benchmark products are inspiration only. No proprietary assets, code, branding, or unauthorized scraping. No superiority claims are authorized without equivalent measured tests.

| Competitor | Official URL | Access Date | Documented Capability | Evidence Level | VSP 4.0 Requirement | Acceptance Criterion |
|---|---|---|---|---|---|---|
| **StudyFetch** | https://www.studyfetch.com/ | 2026-11-29 | Course material → flashcards, quizzes, AI tutor, audio/lecture notes | Official product page | `E01`, `E02`, `E06`, `E08` | Single uploaded PDF produces cited deck, transcript, and hint-first tutor session |
| **NotebookLM** | https://notebook.google/ | 2026-11-29 | Source-grounded Q&A, audio overviews (2-speaker podcast), citations | Official product page | `E01`, `E04`, `45` | 1- or 2-speaker cited script + playable audio; unavailable synthesis explicitly blocked |
| **RemNote** | https://www.remnote.com/ | 2026-11-29 | Integrated notes, bidirectional links, PDF annotations → flashcards, FSRS | Official product page | `E05`, `E22`, `13` | PDF highlight links to note/flashcard and restores on exact page after reload |
| **Quizlet** | https://quizlet.com/ | 2026-11-29 | Public flashcard decks, study modes, timed practice | Official product page | `E12`, `E19` | Opt-in deck publication with attribution; private decks excluded |
| **Knowt** | https://knowt.com/ | 2026-11-29 | Lecture capture, AI notes, cheat sheets, practice tests | Official product page | `E02`, `E04`, `E12` | Consented lecture yields timestamped segments; cheat sheet is editable & printable |
| **Scholarly** | https://scholarly.so/ | 2026-11-29 | Academic study workspace, flashcards, AI grading/feedback | Official product page | `E08`, `E14` | Rubric-based formative feedback with cited excerpts and editable criteria |
| **MyStudyLife** | https://mystudylife.com/ | 2026-11-29 | Semesters, class timetables, assignments, exams | Official product page | `E09`, `E10`, `E11` | Semester dashboard aggregates courses/exams; timetable import previews conflicts |
| **Motion** | https://www.usemotion.com/ | 2026-11-29 | Automatic constraint-aware task & calendar rescheduling | Official product page | `E15` | Delayed task proposes feasible time block without moving pinned events |
| **Reclaim** | https://reclaim.ai/ | 2026-11-29 | Smart time-blocking, habits, focus defense, calendar sync | Official product page | `E15`, `3`, `5` | Respects sleep/rest bounds, timezones, and approval gates |
| **TickTick** | https://ticktick.com/ | 2026-11-29 | Eisenhower matrix, Pomodoro timer, habits, calendar | Official product page | `E23`, `4`, `5` | 4-quadrant DnD updates canonical task priority/status across all views |
| **StudyStream** | https://www.studystream.live/ | 2026-11-29 | Virtual focus rooms, quiet co-working, accountability | Official product page | `E16`, `E17` | Two browser sessions share synced timer state without forced cameras |
| **Obsidian** | https://obsidian.md/ | 2026-11-29 | Bidirectional wikilinks, backlinks, local-first Markdown, graph | Official product page | `E22`, `E25`, `46` | Links/backlinks update on edit/delete; Markdown export/import round-trip passes |
| **Elicit** | https://elicit.com/ | 2026-11-29 | Literature search, evidence tables, citation-grounded synthesis | Official product page | `E24` | Verified DOI/OpenAlex metadata; never fabricates papers or full-text claims |
| **Taskade** | https://www.taskade.com/ | 2026-11-29 | AI workspace builder, multi-agent workflows, mind maps | Official product page | `37`, `43`, `47` | Natural language → validated JSON workspace blueprint with preview & undo |
| **ClickUp** | https://clickup.com/ | 2026-11-29 | Modular workspace, tasks, docs, goals, views | Official product page | `2`, `6`, `E23` | Single task entity powers list, Kanban, calendar, and Eisenhower matrix |
| **Notion** | https://www.notion.com/ | 2026-11-29 | Connected notes, databases, AI Q&A, portable export | Official product page | `12`, `E22`, `E25` | Versioned JSON/Markdown export & dry-run import preserve relationships |
| **n8n** | https://n8n.io/ | 2026-11-29 | Visual node-based workflow automation & triggers | Official product page | `38` | React Flow DAG editor + Inngest durable execution |

## Measured Benchmark Runs (To Be Populated in Phase 19)
- *Closed-loop scenario (Document → Studio Artifact → Timed Practice → Mastery → Schedule Proposal → Focus Session → Export):* Pending Phase 19 execution.
