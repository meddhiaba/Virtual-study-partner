# VSP 2.0 Security Architecture & Audit (`docs/SECURITY.md`)

## 1. VSP 1.0 Remediation Summary
All 10 findings from `docs/AUDIT.md` are eliminated by replacing the Express/MongoDB backend with Next.js App Router + Supabase Auth + PostgreSQL RLS:
- **AUD-01 / AUD-02 (Unauthenticated & IDOR Fiches):** Replaced by Supabase Auth session verification + PostgreSQL RLS policies keyed on `auth.uid()` and `workspace_members`.
- **AUD-03 (Unauthenticated AI):** Replaced by server-side `requireAuth()` + workspace quota enforcement in `/api/ai/*` and Server Actions.
- **AUD-04 / AUD-05 (Public `/uploads` & Unsafe Multer):** Replaced by private Supabase Storage buckets, MIME/size/magic-byte validation, UUID object keys, and short-lived signed URLs (`createSignedUrl`).
- **AUD-06 (Flashcard IDOR & TOCTOU):** Replaced by RLS policies + atomic server-side ownership checks before mutation.
- **AUD-07 (Unauthenticated Socket.IO & Wildcard CORS):** Replaced by authenticated Supabase Realtime channels + LiveKit server-signed participant tokens.
- **AUD-08 / AUD-09 (Broken Admin & Deprecated Gemini):** Replaced by workspace RBAC (`owner`, `admin`, `member`, `viewer`) and Vercel AI SDK with current models (`gemini-2.5-flash` / configurable via env).

---

## 2. Defense-in-Depth Controls

1. **Authentication & Sessions:** Supabase Auth (PKCE, HTTP-only cookies via `@supabase/ssr`), email verification, secure password reset, MFA-ready.
2. **Row-Level Security (RLS):** Enabled on every user/workspace table. Service-role key (`SUPABASE_SERVICE_ROLE_KEY`) is strictly server-only and never exposed to client bundles.
3. **Input Validation:** Zod schemas on all Server Actions and Route Handlers.
4. **Rich-Text & Diagram XSS Prevention:** Tiptap JSON storage + DOMPurify/strict schema sanitization on HTML/Mermaid/SVG output.
5. **SSRF Protection:** URL fetcher validates protocol (`https:` only), blocks private/loopback/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.0.0/16`, `::1`, etc.), and enforces timeouts & response size caps.
6. **AI Prompt Injection Defense:** Retrieved documents and web pages are wrapped as untrusted data delimiters; tool/mutation proposals (tasks, calendar events) require explicit user approval before execution.
7. **HTTP Security Headers:** Configured in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, CSP).
8. **Secrets & Logging:** Environment variables validated via Zod (`src/lib/env.ts`); Sentry `beforeSend` scrubs tokens, cookies, and document contents.
