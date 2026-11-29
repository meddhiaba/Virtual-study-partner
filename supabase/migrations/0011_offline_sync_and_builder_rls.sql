-- VSP 3.0 Phase 14: Advanced Offline Sync & AI Workspace Builder

CREATE TABLE IF NOT EXISTS public.workspace_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  persona TEXT NOT NULL CHECK (persona IN ('student', 'professional', 'personal', 'learner', 'team')),
  blueprint_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.workspace_blueprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  blueprint_json JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'preview' CHECK (status IN ('preview', 'applied', 'rolled_back')),
  applied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sync_mutations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_mutation_id TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('note', 'task', 'flashcard_review', 'course')),
  entity_id TEXT NOT NULL,
  base_version INTEGER NOT NULL DEFAULT 1,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'conflict', 'rejected_revoked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, workspace_id, client_mutation_id)
);

ALTER TABLE public.workspace_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_blueprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sync_mutations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "workspace_templates_read" ON public.workspace_templates FOR SELECT USING (true);
CREATE POLICY "workspace_blueprints_ws" ON public.workspace_blueprints FOR ALL USING (
  EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = workspace_blueprints.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "sync_mutations_owner" ON public.sync_mutations FOR ALL USING (user_id = auth.uid());
