# California Permit Prep

Adaptive practice test app for the **2025 California Driver's Knowledge Test** (Under-18 Provisional Class C, verified against the California Driver's Handbook DL 600 Rev. 6/2025).

> **Disclaimer:** Unofficial study aid for educational practice only. Not affiliated with or endorsed by the California Department of Motor Vehicles (DMV).

## Features
- **200 handcrafted questions** across 8 handbook topics with handbook citations and road-sign visuals.
- **3 Study Modes:** Practice (instant explanations), DMV Exam Simulation (46 questions, 38/46 passing target, 3 skips, optional early-stop), and Weak Spots Drill.
- **DMV Readiness Meter & Adaptive Engine:** Missed or flagged questions automatically resurface until mastered.
- **Zero Server Storage for Test Results:** All test history, question stats, and preferences live **100% in browser `localStorage`** (scoped per signed-in user or Guest, plus JSON backup Export/Import).
- **Lightweight Login / Register + Guest Mode:** Hosted on **Cloudflare Workers** with Static Assets and a minimal **Cloudflare D1** auth table (`users` & `sessions` only — zero test-result data stored server-side).

## Local Development
```bash
npm install
npm test
npm run build

# Apply local D1 auth migrations & run Worker + Static Assets locally
npx wrangler d1 migrations apply DB --local
npx wrangler dev
```

## Deploying to Cloudflare Workers
```bash
npx wrangler login
npx wrangler d1 create ca-permit-prep-auth
# Paste the returned database_id into wrangler.jsonc
npx wrangler d1 migrations apply DB --remote
npm run build && npx wrangler deploy
```
