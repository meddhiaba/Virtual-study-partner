-- VSP 3.0 Phase 11: Personal Knowledge Base, Long-Term Memory, Second Brain & Adaptive Learning

-- 1. Personal Knowledge Base (Feature 45)
CREATE TABLE IF NOT EXISTS public.knowledge_collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'workspace' CHECK (visibility IN ('private', 'workspace')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.knowledge_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id UUID NOT NULL REFERENCES public.knowledge_collections(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('document', 'note', 'course', 'url')),
  source_ref_id UUID,
  title TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'indexing', 'indexed', 'failed')),
  chunk_count INTEGER NOT NULL DEFAULT 0,
  indexed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (collection_id, content_hash)
);

-- 2. AI Second Brain (Feature 41)
CREATE TABLE IF NOT EXISTS public.knowledge_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_kind TEXT NOT NULL CHECK (source_kind IN ('note', 'task', 'course', 'document', 'capture')),
  source_id TEXT NOT NULL,
  target_kind TEXT NOT NULL CHECK (target_kind IN ('note', 'task', 'course', 'document', 'concept')),
  target_id TEXT NOT NULL,
  relation_type TEXT NOT NULL DEFAULT 'related_to',
  link_origin TEXT NOT NULL DEFAULT 'inferred' CHECK (link_origin IN ('inferred', 'user_approved', 'manual')),
  confidence NUMERIC(4,3) NOT NULL DEFAULT 0.500,
  rationale TEXT DEFAULT '',
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Long-Term AI Memory (Feature 39)
CREATE TABLE IF NOT EXISTS public.memory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('preference', 'goal', 'study_fact', 'context')),
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'deleted')),
  opt_in_confirmed BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.memory_provenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_item_id UUID NOT NULL REFERENCES public.memory_items(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('manual', 'conversation', 'note', 'onboarding')),
  source_id TEXT,
  excerpt TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Adaptive Learning (Feature 40)
CREATE TABLE IF NOT EXISTS public.learning_objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  target_mastery NUMERIC(4,3) NOT NULL DEFAULT 0.800,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mastery_estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  objective_id UUID NOT NULL REFERENCES public.learning_objectives(id) ON DELETE CASCADE,
  score NUMERIC(4,3) NOT NULL DEFAULT 0.000,
  confidence NUMERIC(4,3) NOT NULL DEFAULT 0.000,
  basis_summary TEXT NOT NULL DEFAULT '',
  manual_override_score NUMERIC(4,3),
  override_reason TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, objective_id)
);

CREATE TABLE IF NOT EXISTS public.learning_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  objective_id UUID REFERENCES public.learning_objectives(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL CHECK (action_type IN ('review_flashcards', 'remedial_quiz', 'read_source', 'advance_topic')),
  title TEXT NOT NULL,
  rationale TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 1,
  dismissed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_kb_collections_ws ON public.knowledge_collections(workspace_id);
CREATE INDEX IF NOT EXISTS idx_kb_sources_col ON public.knowledge_sources(collection_id, status);
CREATE INDEX IF NOT EXISTS idx_knowledge_links_ws ON public.knowledge_links(workspace_id, link_origin);
CREATE INDEX IF NOT EXISTS idx_memory_items_user ON public.memory_items(workspace_id, user_id, status);
CREATE INDEX IF NOT EXISTS idx_mastery_user_obj ON public.mastery_estimates(user_id, objective_id);

-- Row-Level Security
ALTER TABLE public.knowledge_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_provenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mastery_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_recommendations ENABLE ROW LEVEL SECURITY;

-- Workspace-scoped RLS Policies
CREATE POLICY "kb_collections_member_access" ON public.knowledge_collections
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = knowledge_collections.workspace_id
        AND wm.user_id = auth.uid()
    )
    AND (visibility = 'workspace' OR created_by = auth.uid())
  );

CREATE POLICY "kb_sources_member_access" ON public.knowledge_sources
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = knowledge_sources.workspace_id
        AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "knowledge_links_member_access" ON public.knowledge_links
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = knowledge_links.workspace_id
        AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "memory_items_owner_only" ON public.memory_items
  FOR ALL USING (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = memory_items.workspace_id
        AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "memory_provenance_owner_only" ON public.memory_provenance
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.memory_items mi
      WHERE mi.id = memory_provenance.memory_item_id
        AND mi.user_id = auth.uid()
    )
  );

CREATE POLICY "learning_objectives_member_access" ON public.learning_objectives
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = learning_objectives.workspace_id
        AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "mastery_estimates_owner_only" ON public.mastery_estimates
  FOR ALL USING (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = mastery_estimates.workspace_id
        AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "learning_recommendations_owner_only" ON public.learning_recommendations
  FOR ALL USING (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = learning_recommendations.workspace_id
        AND wm.user_id = auth.uid()
    )
  );
