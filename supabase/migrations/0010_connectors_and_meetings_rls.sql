-- VSP 3.0 Phase 13: Integration Marketplace & Meeting Intelligence

-- 1. Integration Marketplace (Feature 44)
CREATE TABLE IF NOT EXISTS public.connector_catalog (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  requested_scopes TEXT[] NOT NULL DEFAULT '{}',
  is_first_party BOOLEAN NOT NULL DEFAULT true,
  is_available BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.connector_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  connector_id TEXT NOT NULL REFERENCES public.connector_catalog(id) ON DELETE CASCADE,
  account_label TEXT NOT NULL,
  granted_scopes TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'revoked', 'error')),
  token_ref TEXT, -- encrypted server-side reference only
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.connector_sync_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_account_id UUID NOT NULL REFERENCES public.connector_accounts(id) ON DELETE CASCADE,
  last_synced_at TIMESTAMPTZ,
  sync_cursor TEXT,
  health_status TEXT NOT NULL DEFAULT 'healthy' CHECK (health_status IN ('healthy', 'degraded', 'paused')),
  last_error TEXT
);

-- 2. AI Meeting Assistant (Feature 42)
CREATE TABLE IF NOT EXISTS public.meeting_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  consented BOOLEAN NOT NULL DEFAULT false,
  consented_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  UNIQUE (meeting_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_mode TEXT NOT NULL CHECK (source_mode IN ('livekit', 'manual_paste', 'upload')),
  status TEXT NOT NULL DEFAULT 'ready' CHECK (status IN ('recording', 'ready', 'deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.transcript_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transcript_id UUID NOT NULL REFERENCES public.transcripts(id) ON DELETE CASCADE,
  speaker_label TEXT NOT NULL DEFAULT 'Participant',
  timestamp_sec INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.meeting_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transcript_id UUID NOT NULL REFERENCES public.transcripts(id) ON DELETE CASCADE,
  summary TEXT NOT NULL,
  decisions JSONB NOT NULL DEFAULT '[]'::jsonb,
  proposed_actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.connector_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connector_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connector_sync_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transcript_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_summaries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "connector_catalog_read_all" ON public.connector_catalog FOR SELECT USING (true);
CREATE POLICY "connector_accounts_owner" ON public.connector_accounts FOR ALL USING (user_id = auth.uid());
CREATE POLICY "connector_sync_owner" ON public.connector_sync_state FOR ALL USING (
  EXISTS (SELECT 1 FROM public.connector_accounts ca WHERE ca.id = connector_sync_state.connector_account_id AND ca.user_id = auth.uid())
);
CREATE POLICY "meeting_consents_owner" ON public.meeting_consents FOR ALL USING (user_id = auth.uid());
CREATE POLICY "transcripts_ws" ON public.transcripts FOR ALL USING (
  EXISTS (SELECT 1 FROM public.workspace_members wm WHERE wm.workspace_id = transcripts.workspace_id AND wm.user_id = auth.uid())
);
CREATE POLICY "transcript_segments_ws" ON public.transcript_segments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.transcripts t JOIN public.workspace_members wm ON wm.workspace_id = t.workspace_id WHERE t.id = transcript_segments.transcript_id AND wm.user_id = auth.uid())
);
CREATE POLICY "meeting_summaries_ws" ON public.meeting_summaries FOR ALL USING (
  EXISTS (SELECT 1 FROM public.transcripts t JOIN public.workspace_members wm ON wm.workspace_id = t.workspace_id WHERE t.id = meeting_summaries.transcript_id AND wm.user_id = auth.uid())
);
