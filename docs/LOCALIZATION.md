# VSP 4.0 Localization, RTL & Low-Bandwidth (`docs/LOCALIZATION.md`)

**Settings Route:** `/settings` | **Migration:** `supabase/migrations/0016_inclusive_preferences_rls.sql`

- **E26 Multilingual UI & AI Assistance:** Supports English (`en`, LTR), French (`fr`, LTR), and Arabic (`ar`, RTL via `dir="rtl"`), locale-aware number/date formatting (`Intl.NumberFormat` / `Intl.DateTimeFormat`), and an optional Tunisian Arabic (`tunisian_ar`) tutoring style with explicit accuracy disclaimer. User-authored notes remain in their original language unless translation is requested.
- **E27 Low-Bandwidth Mode:** Opt-in preference (`low_bandwidth_mode` in `profiles` + `data-low-bandwidth` DOM attribute) that reduces media preloads and enables text-only AI/study fallbacks without caching sensitive data indiscriminately.
