-- VSP 4.0 Phase 15: Learning Studio (E01-E08)
-- Reuses documents, notes, courses, transcripts, ai_conversations, background_jobs

CREATE TABLE IF NOT EXISTS public.learning_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  artifact_type TEXT NOT NULL CHECK (
    artifact_type IN (
      'podcast',
      'presentation',
      'cheat_sheet',
      'socratic_session',
      'homework_scan',
      'essay_evaluation'
    )
  ),
  title TEXT NOT NULL,
  content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  content_hash TEXT NOT NULL,
  prompt_version TEXT NOT NULL DEFAULT 'v4.0.0',
  model_id TEXT NOT NULL DEFAULT 'gemini-2.5-flash',
  locale TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL DEFAULT 'ready' CHECK (
    status IN ('draft', 'rendering', 'ready', 'blocked', 'failed')
  ),
  blocked_reason TEXT,
  export_format TEXT,
  storage_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_learning_artifacts_ws_user
  ON public.learning_artifacts(workspace_id, user_id, artifact_type, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_learning_artifacts_cache_scope
  ON public.learning_artifacts(workspace_id, user_id, artifact_type, content_hash, prompt_version, model_id, locale);

CREATE TABLE IF NOT EXISTS public.artifact_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artifact_id UUID NOT NULL REFERENCES public.learning_artifacts(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('document', 'note', 'course', 'transcript')),
  source_id TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  page_number INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_artifact_sources_artifact
  ON public.artifact_sources(artifact_id);

CREATE TABLE IF NOT EXISTS public.lecture_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  consent_granted BOOLEAN NOT NULL DEFAULT false,
  consent_granted_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'idle' CHECK (
    status IN ('idle', 'recording', 'paused', 'stopped', 'completed')
  ),
  transcript_id UUID REFERENCES public.transcripts(id) ON DELETE SET NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lecture_sessions_ws
  ON public.lecture_sessions(workspace_id, user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.pdf_annotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  document_version INTEGER NOT NULL DEFAULT 1,
  page_number INTEGER NOT NULL CHECK (page_number >= 1),
  annotation_type TEXT NOT NULL CHECK (annotation_type IN ('highlight', 'comment', 'bookmark')),
  anchor_text TEXT NOT NULL DEFAULT '',
  coords_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  note_text TEXT,
  linked_note_id UUID REFERENCES public.notes(id) ON DELETE SET NULL,
  linked_flashcard_id UUID REFERENCES public.flashcards(id) ON DELETE SET NULL,
  color TEXT NOT NULL DEFAULT '#7464E9',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pdf_annotations_doc_page
  ON public.pdf_annotations(document_id, page_number, user_id);

ALTER TABLE public.learning_artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifact_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lecture_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdf_annotations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "learning_artifacts_ws_member" ON public.learning_artifacts
  FOR ALL USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = learning_artifacts.workspace_id
        AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "artifact_sources_parent" ON public.artifact_sources
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.learning_artifacts la
      WHERE la.id = artifact_sources.artifact_id
        AND (
          la.user_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM public.workspace_members wm
            WHERE wm.workspace_id = la.workspace_id
              AND wm.user_id = auth.uid()
          )
        )
    )
  );

CREATE POLICY "lecture_sessions_owner" ON public.lecture_sessions
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "pdf_annotations_ws_member" ON public.pdf_annotations
  FOR ALL USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = pdf_annotations.workspace_id
        AND wm.user_id = auth.uid()
    )
  );
