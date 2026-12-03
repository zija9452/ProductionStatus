---
id: 1325
title: Background reads via route handler
stage: green
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "performance", "security", "route-handler"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/app/api/sync/read/route.ts
  - src/lib/offline/read.ts
  - src/lib/offline/details.ts
  - src/lib/offline/db.ts
  - src/lib/offline/warm-lists.ts
  - src/components/work/WorkList.tsx
  - src/components/work/ShortfallList.tsx
  - tests/e2e/sync-read.spec.ts
  - specs/019-offline-sync/tasks.md
  - specs/019-offline-sync/research.md
  - PROGRESS.md
tests:
  - tests/e2e/sync-read.spec.ts (3/3 on dev server)
  - unit 816/816
  - tsc (app + sw), eslint
---

## Prompt

ok ok

## Response snapshot

Implemented step 1 and the two fixes.

New GET /api/sync/read route:
- one route for list, detail, form, sf-list, sf-detail, cf-list and cf-detail;
- reuses the existing functions and their permission checks;
- 401/403 JSON, 400 for a bad query, 404 when an item is gone, no-store;
- the answer carries the user id.

Client read helper: StopSaving on 401/403 or when the account changed; GONE on 404.

Callers switched off Server Actions: warm-lists, and the on-page warms in WorkList and ShortfallList.

Fixes:
- on GONE, the saved copy is deleted;
- Dexie v2 adds a seenAt index; unchanged items still in a list get seenAt touched; when the device is full, copies are evicted by seenAt.

e2e: refusals, stage read and 404, dual-role reads. Not yet tested in a browser on 3100 (needs a rebuild).

## Outcome

- ✅ Impact: Clicks no longer queue behind background saving (expected; owner test pending).
- 🧪 Tests: e2e 3/3, unit 816/816, tsc/eslint clean
- 📁 Files: 7 source, 1 test, 3 docs
- 🔁 Next prompts: owner test on 3100; then T067 packets, T066 change check
- 🧠 Reflection: the per-item request count is unchanged until T067.

## Evaluation notes (flywheel)

- Failure modes observed: one transient Neon "fetch failed" on first run
- Graders run and results (PASS/FAIL): playwright PASS, vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): T067
