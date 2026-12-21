# AGENTS.md — California Permit Prep (`ca-permit-prep`)

> Project-level agent guide for daily and unattended 24/7 AI-assisted sessions.

## Project Overview
- **Product:** California Permit Prep — adaptive 2025 CA DMV written permit test study web app
- **GitHub Repo:** `https://github.com/411matt/ca-permit-prep.git`
- **Local Path:** `C:\Users\411ma\Downloads\dmv`
- **Daily Workflow Journal:** https://app.notion.com/p/43d787aa90b98120b8f1d7a25af9e008

## Stack
- **Frontend:** Vite `6` + React `19` + `lucide-react` + Vitest `3`
- **Hosting & Auth:** Cloudflare Workers (Static Assets serving `dist/`) + Cloudflare D1 (`DB` binding for `users` & `sessions` ONLY)
- **Study Data Persistence:** **100% browser `localStorage`** (`src/engine/storage.js`, scoped by user ID or guest) — never write test results or question stats to D1!

## Key Paths
- `src/App.jsx` — Main shell, auth session bootstrap, guest mode, and scoped `localStorage` state
- `src/components/AuthModal.jsx` — Sign In / Create Account / Continue as Guest UI
- `src/engine/storage.js` — Per-user `localStorage` persistence + one-time migration from legacy `ca_permit_prep_v1`
- `src/engine/adaptive.js` — Adaptive question selection & readiness math (`adaptive.test.js`)
- `src/data/questions/` — 200 CA Driver's Handbook questions across 8 topics
- `worker/index.js` & `worker/authCrypto.js` — Cloudflare Worker `/api/auth/*` endpoints + Web Crypto PBKDF2/session helpers
- `migrations/0001_auth.sql` — D1 auth tables (`users`, `sessions`)
- `wrangler.jsonc` — Cloudflare Workers + Static Assets + D1 + Observability config

## Commands & Verification
- **Unit tests:** `npm test`
- **Production build:** `npm run build`
- **Local D1 migrations:** `npx wrangler d1 migrations apply DB --local`
- **Local Workers preview:** `npx wrangler dev`
- **Full verification check:** `npm test && npm run build`

## Safety Guardrails
- **Never commit secrets or handbook PDFs:** Keep `.env*`, `.dev.vars`, `.wrangler/`, and `8-11-25-DL-600-R6-2025-WWW.pdf` out of git.
- **Zero test-data bloat on Worker/D1:** Never send `questionStats` or `testHistory` to the Cloudflare Worker or D1.
- **Workers best practices:** Keep `observability.enabled` and `observability.traces.enabled` set to `true` in `wrangler.jsonc`, use Web Crypto + constant-time comparisons, and never store request state in module scope.
