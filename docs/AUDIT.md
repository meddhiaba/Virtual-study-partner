# VSP 1.0 Repository Audit (`docs/AUDIT.md`)

**Audit Date:** 2026-11-28  
**Baseline Reference:** `vsp-v1-baseline` (`c6d739732305976b6c3cbac5c619e4e89d8297f2` on `main`)  
**Development Branch:** `develop/v2`

---

## 1. Executive Summary

Virtual Study Partner 1.0 (`vsp`) is a split-stack prototype consisting of an Angular 18 SPA (`front-end/`) and an Express 5 + Prisma 6 + MongoDB API server (`back-end/`). While it demonstrates core concepts (authentication, study notes/"fiches", flashcards, a Gemini chatbot, and basic Socket.IO WebRTC signaling), it is **not production-ready** due to critical security gaps (unauthenticated endpoints, missing ownership checks, public exposure of private uploads, unauthenticated AI endpoint), incomplete features (broken admin routes, unused `Progression` analytics, no calendar/tasks/goals/habits), and outdated/fragile dependencies.

---

## 2. Actual Repository Inventory

### 2.1 Backend (`back-end/`)
- **Runtime & Framework:** Node.js (ESM `"type": "module"`), Express `^5.1.0`, `cors ^2.8.5`, `dotenv ^16.5.0`.
- **Database & ORM:** MongoDB via Prisma `^6.7.0` (`@prisma/client ^6.7.0`) + unused `mongoose ^8.14.1` dependency.
- **Auth:** `bcryptjs ^3.0.2`, `jsonwebtoken ^9.0.2` (1h expiry JWT in `Authorization: Bearer <token>`).
- **AI:** `@google/genai ^0.13.0`, `@google/generative-ai ^0.24.1` (duplicate SDKs), `config/gemini.js` referencing `gemini-1.5-flash`, `chatbot.controller.js` calling `gemini-2.0-flash`.
- **Uploads:** `multer ^1.4.5-lts.2` storing files on local disk (`uploads/`).
- **Realtime:** `socket.io ^4.8.1` attached to HTTP server, hardcoded CORS origin `http://localhost:4200`.

### 2.2 Frontend (`front-end/`)
- **Framework:** Angular `^18.2.0` (`@angular/core`, `@angular/router`, `@angular/forms`, `rxjs ~7.8.0`).
- **Environment:** `src/app/environments/environment.ts` points to `http://localhost:3000`.
- **Routes (`app.routes.ts`):**
  - `/home`, `/apropos`, `/login`, `/sign-in`, `/public-fiches`
  - `/espace_compte/:idu` (with children: `homeuser`, `chatbot`, `createfiche`, `voirfiche`, `flashcard-list`, `flashcard-detail/:setId`, `flashcardreview/:setId/review`)

### 2.3 Database Models (`back-end/prisma/schema.prisma`)
| Model | Purpose | Notes / Issues |
|---|---|---|
| `Utilisateur` | Users (`USER`, `ADMIN`) | Stores bcrypt `motDePasse`, `profilePicture` |
| `Fiche` | Study notes (`PUBLIC`, `PRIVE`) | No workspace/sharing granularity |
| `FicheContent` | Ordered blocks (`TEXT`, `IMAGE`, `VIDEO`, `LINK`, `PDF`) | References `Media` |
| `Media` | Uploaded file URLs & MIME types | Local `/uploads/...` path |
| `Meet` | Meeting links (`lien`, `date`, `heure`) | Defined in schema, no backend routes/controllers implemented |
| `Progression` | Aggregate flashcard stats (`totalAttempts`, `correctAnswers`, `accuracy`) | Updated in `recordAttempt` |
| `FlashcardSet` | Flashcard decks | No spaced-repetition metadata |
| `Flashcard` | Question/answer cards | No FSRS fields (`stability`, `difficulty`, `due`) |
| `FlashcardAttempt` | Attempt log (`correct`, `attemptedAt`) | No interval/rating tracking |

---

## 3. Critical Security & Architecture Findings

| ID | Severity | Location | Finding |
|---|---|---|---|
| **AUD-01** | **Critical** | `back-end/routes/fiche.routes.js` | **Zero authentication** on all fiche endpoints (`POST /`, `GET /user/:userId`, `GET /userFiches`, `GET /:ficheId`, `PUT /:ficheId`, `DELETE /:ficheId`). Any anonymous user can read, modify, or delete any private fiche. |
| **AUD-02** | **Critical** | `back-end/controllers/fiche.controller.js` | **No ownership verification**; `createFicheWithUpload` trusts `userId` from `req.body` (IDOR). |
| **AUD-03** | **Critical** | `back-end/routes/chatbot.routes.js` | `authenticate` is imported but **not applied** to `POST /api/chatbot/message`. Unauthenticated users can consume the Gemini API key quota. |
| **AUD-04** | **Critical** | `back-end/index.js` | `app.use('/uploads', express.static(...))` **publicly serves all uploaded files**, including attachments belonging to `PRIVE` fiches. |
| **AUD-05** | **High** | `back-end/routes/fiche.routes.js` | Bypasses `upload.middleware.js` and defines an unrestricted `multer` instance using `file.originalname` (path traversal / arbitrary file upload / no size limit / no MIME check). |
| **AUD-06** | **High** | `back-end/controllers/flashcards.controller.js` | `addCardToSet` does not verify `set.createdById === req.user.id`. `updateCard` mutates the DB **before** checking ownership (post-mutation authorization). `recordAttempt` does not verify card/set access. |
| **AUD-07** | **High** | `back-end/index.js` | Socket.IO signaling (`join-room`, `offer`, `answer`, `ice-candidate`) has **no authentication or room authorization**. `app.use(cors())` allows all origins. |
| **AUD-08** | **Medium** | `back-end/routes/admin.routes.js` | Incomplete/broken admin module: imports `requireAdmin` from wrong file (`auth.middleware.js` instead of `role.middlware.js`), references non-existent `admin.controller.js`, and is never mounted in `index.js`. |
| **AUD-09** | **Medium** | `back-end/config/gemini.js` | References deprecated `gemini-1.5-flash` and embeds `API_KEY` in URL query string; duplicate Gemini SDKs (`@google/genai` and `@google/generative-ai`) in `package.json`. |
| **AUD-10** | **Low** | Git history | No hardcoded `.env` secrets were found in tracked files (`c6d7397`), though `environment.ts` is tracked with local dev URL. |

---

## 4. Migration Decision

Per the VSP 2.0 Master Prompt, VSP 1.0 (`vsp-v1-baseline`) is preserved via Git tag `vsp-v1-baseline` and untouched `main` branch. On `develop/v2`, we are migrating to a **unified full-stack Next.js App Router + Supabase** architecture, retiring Angular, Express, MongoDB, and Prisma, and replacing them with modular, RLS-enforced, TypeScript-strict SaaS modules.
