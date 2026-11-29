-- VSP 4.0 Phase 16: Academic Center & Examination Intelligence (E09-E14)

CREATE TABLE IF NOT EXISTS public.academic_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  starts_on DATE NOT NULL,
  ends_on DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.grading_schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  scale_max NUMERIC(6,2) NOT NULL DEFAULT 20,
  passing_threshold NUMERIC(6,2) NOT NULL DEFAULT 10,
  conversion_rules_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.grade_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  term_id UUID REFERENCES public.academic_terms(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  score NUMERIC(6,2),
  max_score NUMERIC(6,2) NOT NULL DEFAULT 20 CHECK (max_score > 0),
  coefficient NUMERIC(6,2) NOT NULL DEFAULT 1 CHECK (coefficient >= 0),
  is_retake BOOLEAN NOT NULL DEFAULT false,
  is_official BOOLEAN NOT NULL DEFAULT false,
  is_predicted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.timetable_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  term_id UUID REFERENCES public.academic_terms(id) ON DELETE SET NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  entries_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('preview', 'imported', 'undone')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.assessment_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('timed_exam', 'oral_exam')),
  title TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 1800,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  score NUMERIC(6,2),
  max_score NUMERIC(6,2),
  is_practice BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_topic_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  topic_name TEXT NOT NULL,
  weight NUMERIC(4,2) NOT NULL DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS public.mastery_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_name TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (
    source_type IN ('quiz', 'timed_exam', 'oral_exam', 'flashcard', 'manual_override')
  ),
  source_id TEXT NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0,
  total_count INTEGER NOT NULL DEFAULT 0,
  confidence NUMERIC(4,3) NOT NULL DEFAULT 0.5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.academic_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grading_schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grade_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_topic_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mastery_evidence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "academic_terms_ws" ON public.academic_terms FOR ALL USING (
  user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = academic_terms.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "grading_schemes_ws" ON public.grading_schemes FOR ALL USING (
  EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = grading_schemes.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "grade_items_ws" ON public.grade_items FOR ALL USING (
  user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = grade_items.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "timetable_imports_owner" ON public.timetable_imports FOR ALL USING (user_id = auth.uid());
CREATE POLICY "assessment_sessions_owner" ON public.assessment_sessions FOR ALL USING (user_id = auth.uid());
CREATE POLICY "question_topic_links_ws" ON public.question_topic_links FOR ALL USING (
  EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = question_topic_links.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "mastery_evidence_owner" ON public.mastery_evidence FOR ALL USING (user_id = auth.uid());
