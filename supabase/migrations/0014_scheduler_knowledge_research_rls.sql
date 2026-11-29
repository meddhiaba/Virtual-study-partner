-- VSP 4.0 Phase 17: Intelligent Planner, Bidirectional Links, Research & Import/Export (E15, E22-E25)

CREATE TABLE IF NOT EXISTS public.schedule_constraints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  sleep_start_hour INTEGER NOT NULL DEFAULT 23 CHECK (sleep_start_hour BETWEEN 0 AND 23),
  sleep_end_hour INTEGER NOT NULL DEFAULT 7 CHECK (sleep_end_hour BETWEEN 0 AND 23),
  max_daily_study_minutes INTEGER NOT NULL DEFAULT 360 CHECK (max_daily_study_minutes > 0),
  respect_pinned_events BOOLEAN NOT NULL DEFAULT true,
  auto_apply_low_risk BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.schedule_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trigger_reason TEXT NOT NULL,
  diff_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  unschedulable_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'undone')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.note_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  source_note_id UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  target_note_id UUID REFERENCES public.notes(id) ON DELETE SET NULL,
  link_text TEXT NOT NULL,
  is_ai_suggested BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.research_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doi TEXT,
  openalex_id TEXT,
  title TEXT NOT NULL,
  authors_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  year INTEGER,
  source_venue TEXT,
  access_status TEXT NOT NULL DEFAULT 'abstract_only' CHECK (
    access_status IN ('open_access', 'abstract_only', 'restricted')
  ),
  abstract_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_research_refs_doi
  ON public.research_references(workspace_id, doi)
  WHERE doi IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.import_export_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('import', 'export')),
  format TEXT NOT NULL CHECK (format IN ('json', 'csv', 'markdown', 'ics')),
  dry_run BOOLEAN NOT NULL DEFAULT true,
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.schedule_constraints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.note_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_export_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "schedule_constraints_owner" ON public.schedule_constraints FOR ALL USING (user_id = auth.uid());
CREATE POLICY "schedule_proposals_owner" ON public.schedule_proposals FOR ALL USING (user_id = auth.uid());
CREATE POLICY "note_links_ws" ON public.note_links FOR ALL USING (
  EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = note_links.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "research_references_ws" ON public.research_references FOR ALL USING (
  user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = research_references.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "import_export_jobs_owner" ON public.import_export_jobs FOR ALL USING (user_id = auth.uid());
