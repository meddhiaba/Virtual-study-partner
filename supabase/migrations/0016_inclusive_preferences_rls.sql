-- VSP 4.0 Phase 19: Inclusive UX — Multilingual & Low-Bandwidth Preferences (E26, E27)

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferred_locale TEXT NOT NULL DEFAULT 'en'
    CHECK (preferred_locale IN ('en', 'fr', 'ar')),
  ADD COLUMN IF NOT EXISTS tutor_style TEXT NOT NULL DEFAULT 'standard'
    CHECK (tutor_style IN ('standard', 'tunisian_ar')),
  ADD COLUMN IF NOT EXISTS low_bandwidth_mode BOOLEAN NOT NULL DEFAULT false;
