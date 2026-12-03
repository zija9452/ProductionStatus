---
id: 1326
title: Finish low usage steps
stage: green
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "performance", "neon", "vercel"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/app/api/sync/read/route.ts
  - src/lib/offline/read.ts
  - src/lib/offline/wire.ts
  - src/lib/offline/versions.ts
  - src/lib/offline/details.ts
  - src/lib/offline/warm-lists.ts
  - src/lib/offline/db.ts
  - src/components/offline/OfflineSession.tsx
  - src/components/ui/NotificationBell.tsx
  - src/components/work/WorkList.tsx
  - src/components/work/ShortfallList.tsx
  - src/app/(staff)/app/layout.tsx
  - tests/unit/offline-wire.test.ts
  - tests/e2e/sync-read.spec.ts
  - specs/019-offline-sync/tasks.md
  - specs/019-offline-sync/research.md
  - PROGRESS.md
tests:
  - tests/e2e/sync-read.spec.ts 4/4
  - tests/e2e/sync-api.spec.ts 7/7
  - unit 819/819
  - tsc app + sw, eslint
---

## Prompt

bski bhi j=hi gy ehen ?bski bhi complrtr kto

(mid-turn: "counter kia ?")

## Response snapshot

Finished T066–T069.

T066, the change stamp:
- uses the sum of n_tup_ins/upd/del from pg_stat_user_tables (sign-in tables and offline_op excluded);
- measured that reads alone don't move it, and the e2e confirms it moves on a write;
- OfflineSession skips the whole save when the stamp is unchanged and the last full save was within 24h;
- the staff bell's 5-minute check reloads only when the stamp moved.

T067:
- details in packets of 50 (server runs 4 at a time, answer capped at 3 MB);
- all first pages in one "lists" call; all shortfall lists in one "sf-lists" call;
- wire.ts keeps Date, Map, Set and bigint through JSON.

T068:
- MAX_AGE changed to 7 days;
- the shared reqVer now includes updatedAt, with times as numbers;
- this fixed a mismatch between the WorkList and background versions (Date vs string, ".d").

T069: page copies are saved only when the stamp moved; shortfall lists come in one call.

Explained the "counter" in plain words: the database's own tally of changes.

## Outcome

- ✅ Impact: Idle check is 1 call per 15 minutes; a change costs a handful of calls instead of hundreds.
- 🧪 Tests: e2e 4/4 + 7/7, unit 819/819, tsc/eslint clean; 3100 browser test pending (needs rebuild)
- 📁 Files: 12 source, 2 tests, 3 docs
- 🔁 Next prompts: owner rebuild + test on 3100; offline-sync e2e on 3100
- 🧠 Reflection: JSON loses Dates; the wire format is needed once Server Actions are swapped for fetch.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): all PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): run tests/e2e/offline-sync.spec.ts on 3100
