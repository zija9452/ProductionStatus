---
id: 0849
title: Implement master cache with tests
stage: green
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["caching","performance","auth","testing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/cache/master.ts (new)
 - src/lib/admin/queries.ts
 - src/lib/requests/shipments.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/shipment-actions.ts
 - src/lib/auth/guards.ts
 - src/lib/realtime/signal.ts
 - tests/unit/master-cache.test.ts (new)
 - tests/e2e/master-cache.spec.ts (new)
tests:
 - tests/unit/master-cache.test.ts (6 pass; mutation-checked: fails when updateTag removed or docUrl added)
 - full vitest 718 pass, tsc clean, next build ok
 - tests/e2e/master-cache.spec.ts (2 pass: cross-admin add/rename/delete; disabled user blocked)
 - A/B DB-call measurement on prod build
---

## Prompt

ok again kro , then implement kro , or hr point pr test  or tesster ki trha test bhi

(mid-turn) gimme short details , what u did , and why , and whats did it effect on my app ?

## Response snapshot

Implemented: React cache() on getUser; "use cache: remote" + cacheMaster() (tag "master", 60s/10min/1day) on printLists, transferLists, activeMachineNames, activeCouriers, orderFabrics, ownFabricGsm, listDepartments; updateTag(MASTER_TAG) in admin done() and addCourier; printListsFor no longer mutates cached result; signal.ts uses env() secret instead of "jns" fallback. Skipped indexes (44 rows, 0.025ms queries) and withTx pool reuse (Neon serverless guidance). A/B: departments 23->19 DB calls (~535->~420ms), inbox 29->26, printing 33->30. Found 1232 rows in session table.

## Outcome

- ✅ Impact: fewer DB round trips per page, live data untouched
- 🧪 Tests: unit + e2e + build all green
- 📁 Files: 7 modified, 3 new
- 🔁 Next prompts: sidebar counts batching; expired session cleanup; verify Vercel remote cache after deploy
- 🧠 Reflection: biggest remaining cost is sidebar count queries (live, not cacheable)

## Evaluation notes (flywheel)

- Failure modes observed: e2e delete race (test bug, fixed); stale server on port during A/B
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): one SQL for all sidebar counts
