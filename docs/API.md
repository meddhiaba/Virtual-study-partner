# VSP 2.0 API, Integrations, AI & Testing Reference (`docs/API.md`)

## Route Handlers
- `GET /api/health` — Application & Supabase configuration healthcheck.
- `GET /auth/callback` — Supabase PKCE session exchange with open-redirect guard.
- `POST /api/ai/chat` — Authenticated, Zod-validated streaming AI endpoint (Vercel AI SDK + Gemini).
- `POST /api/livekit/token` — Authenticated LiveKit room authorization endpoint.
- `POST /api/github/analyze` — SSRF-guarded static GitHub repository tree analyzer.
- `GET /api/integrations/ics` — Authenticated RFC 5545 `.ics` calendar export.

## External Integrations & Credentials Status
- **Supabase:** Configured via `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
- **Google Gemini:** Configured via `GOOGLE_GENERATIVE_AI_API_KEY` (returns explicit `503` notice when unset).
- **LiveKit:** Configured via `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL` (returns explicit `503` notice when unset).
- **Resend / Inngest / PostHog / Sentry / Google OAuth:** Documented in `.env.example`; disabled gracefully until credentials are provided.
