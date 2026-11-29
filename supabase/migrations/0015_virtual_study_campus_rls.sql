-- VSP 4.0 Phase 18: Virtual Study Campus (E16-E21)

CREATE TABLE IF NOT EXISTS public.focus_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
  host_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('public', 'private')),
  quiet_mode BOOLEAN NOT NULL DEFAULT true,
  timer_duration_seconds INTEGER NOT NULL DEFAULT 1500,
  timer_started_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.accountability_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  partner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'revoked', 'blocked')),
  shared_commitment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (requester_id, partner_id)
);

CREATE TABLE IF NOT EXISTS public.quiz_live_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
  host_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE SET NULL,
  join_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'finished')),
  scores_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.public_deck_publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id UUID NOT NULL REFERENCES public.flashcard_decks(id) ON DELETE CASCADE,
  publisher_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  license TEXT NOT NULL DEFAULT 'CC-BY-4.0',
  attribution_text TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.community_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('room', 'deck', 'user', 'group')),
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.challenge_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_key TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
  opted_out BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (challenge_id, user_id, event_key)
);

ALTER TABLE public.focus_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accountability_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_live_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_deck_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "focus_rooms_read" ON public.focus_rooms FOR SELECT USING (visibility = 'public' OR host_user_id = auth.uid());
CREATE POLICY "focus_rooms_write" ON public.focus_rooms FOR ALL USING (host_user_id = auth.uid());
CREATE POLICY "accountability_participants" ON public.accountability_links FOR ALL USING (requester_id = auth.uid() OR partner_id = auth.uid());
CREATE POLICY "quiz_live_host_or_active" ON public.quiz_live_sessions FOR ALL USING (host_user_id = auth.uid() OR status = 'active');
CREATE POLICY "public_decks_read" ON public.public_deck_publications FOR SELECT USING (is_published = true OR publisher_id = auth.uid());
CREATE POLICY "public_decks_write" ON public.public_deck_publications FOR ALL USING (publisher_id = auth.uid());
CREATE POLICY "community_reports_reporter" ON public.community_reports FOR ALL USING (reporter_id = auth.uid());
CREATE POLICY "challenge_events_owner" ON public.challenge_events FOR ALL USING (user_id = auth.uid());
