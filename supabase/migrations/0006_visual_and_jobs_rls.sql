-- ============================================================================
-- VSP 2.0 Migration 0006: Visual Intelligence & Background Jobs + RLS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.knowledge_graphs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0 AND char_length(title) <= 200),
  nodes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  edges_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.generated_diagrams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0 AND char_length(title) <= 200),
  diagram_type TEXT NOT NULL CHECK (diagram_type IN ('flowchart', 'mindmap', 'sequence', 'architecture')),
  mermaid_source TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.background_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_type TEXT NOT NULL CHECK (job_type IN ('doc_extract', 'repo_analysis', 'edu_video', 'calendar_sync')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  result JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.knowledge_graphs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_diagrams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.background_jobs ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['knowledge_graphs', 'generated_diagrams', 'background_jobs']
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS "Workspace members can view %1$s" ON public.%1$s;
       CREATE POLICY "Workspace members can view %1$s" ON public.%1$s
       FOR SELECT USING (public.is_workspace_member(workspace_id));',
      tbl
    );
    EXECUTE format(
      'DROP POLICY IF EXISTS "Workspace writers can mutate %1$s" ON public.%1$s;
       CREATE POLICY "Workspace writers can mutate %1$s" ON public.%1$s
       FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY[''owner'',''admin'',''member'']::public.workspace_role[]))
       WITH CHECK (public.has_workspace_role(workspace_id, ARRAY[''owner'',''admin'',''member'']::public.workspace_role[]));',
      tbl
    );
  END LOOP;
END $$;
