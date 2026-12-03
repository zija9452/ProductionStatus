---
id: 1252
title: T001 Serwist spike green
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.implement (T001-T002)
labels: ["offline", "serwist", "service-worker", "spike", "playwright"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - package.json
 - package-lock.json
 - serwist.config.mjs
 - src/sw/sw.ts
 - src/sw/tsconfig.json
 - src/app/~offline/page.tsx
 - src/components/offline/OfflineProvider.tsx
 - src/app/(staff)/app/layout.tsx
 - next.config.ts
 - tsconfig.json
 - eslint.config.mjs
 - .gitignore
 - tests/e2e/offline-sync.spec.ts
 - specs/019-offline-sync/research.md
 - specs/019-offline-sync/tasks.md
tests:
 - tests/e2e/offline-sync.spec.ts (5/5 green on production build)
 - npm test (765 passed)
---

## Prompt

ok start ??

(mid-turn) plan sb ka bn gya he ? kch rehta to nhi he ?? last me complete ek e2e test kr len ge

## Response snapshot

Installed dexie 4.4.7, serwist/@serwist/next/@serwist/cli 9.6.0 and esbuild. Added serwist.config.mjs (configurator mode, precachePrerendered false, /~offline extra entry); the build script runs serwist build after next build. The SW at src/sw/sw.ts has its own tsconfig (precache, NetworkFirst for /app pages except administration/reports, only 200 non-redirect HTML, /~offline fallback) and is registered with scope /app/ via OfflineProvider in the staff layout (off in dev). /sw.js gets a no-cache header.

Playwright spike on a production build: a saved stage queue reloads offline and hydrates with every JS file from the precache, a second saved page opens, and an unsaved page shows the fallback. Fixed one test race (two framenavigated events per load, not a reload loop); 5/5 green. tsc, lint and 765 unit tests pass.

Recorded results in research R3; T001/T002 marked partly done (SM-T510 kiosk and Vercel checks pending). Added T063 for the final full e2e at the end.

## Outcome

- ✅ Impact: Offline page loading proven on desktop Chrome.
- 🧪 Tests: offline-sync e2e 5/5; unit 765 passed
- 📁 Files: see list
- 🔁 Next prompts: Test on the SM-T510 in MDM Secure Browser (needs a deploy or LAN URL); then Phase 2 foundational tasks T003+.
- 🧠 Reflection: A flaky test led to a suspected reload loop; logging all requests proved it was only a test race.

## Evaluation notes (flywheel)
