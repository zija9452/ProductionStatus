---
id: 1332
title: No page reload on reconnect
stage: green
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "serwist", "bug", "forms"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/offline/OfflineProvider.tsx
  - src/components/offline/OfflineSession.tsx
  - tests/e2e/online-again.spec.ts
  - specs/019-offline-sync/tasks.md
  - PROGRESS.md
tests:
  - tests/e2e/online-again.spec.ts (fails on old 3100 build as expected: 1 reload; to pass after rebuild)
  - tsc, eslint
---

## Prompt

shipment me net nhi ho to wo draft nhi hota sync k liye , ye best he , lekin net aty hi wo puri bnai hui hmari hipment page load hota he or sb chla jata he ,aesa q ??

(then) or sirf yhi acc ho rha he or to koi nhi ho rha e

(then) ok

## Response snapshot

Reproduced on 3100: on "online" the browser did a full document reload of /app/queue and the half-filled Shipment form was gone. The cause is SerwistProvider's reloadOnOnline, which defaults to true and calls location.reload(). It affects every staff account and page (not the customer portal, not dev 3000).

Fix:
- reloadOnOnline={false};
- OfflineSession now calls router.refresh() when connectivity returns, so data is fresh and typed input stays.

Turned the probe into the regression test online-again.spec.ts. It fails on the old build (1 reload); needs a rebuild to pass.

## Outcome

- ✅ Impact: Typing survives internet coming back on all staff pages (pending rebuild test).
- 🧪 Tests: new e2e (red on old build), tsc/eslint clean
- 📁 Files: 2 source, 1 test, 2 docs
- 🔁 Next prompts: rebuild 3100, run SYNC_BASE_URL=http://localhost:3100 npx playwright test online-again
- 🧠 Reflection: library defaults can undo app behaviour; check them.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): online-again FAIL on old build (expected)
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
