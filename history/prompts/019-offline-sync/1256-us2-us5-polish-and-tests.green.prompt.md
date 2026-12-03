---
id: 1256
title: US2-US5 polish and tests
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.implement (T039-T053)
labels: ["offline", "admin-search", "notifications", "sw-update", "e2e"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/api/sync/orders/route.ts
 - src/lib/offline/orders.ts
 - src/lib/offline/connectivity.ts
 - src/lib/offline/runner.ts
 - src/lib/offline/apply.ts
 - src/lib/domain/notifications.ts
 - src/lib/admin/queries.ts
 - src/components/admin/UsersAdmin.tsx
 - src/components/offline/OfflineSession.tsx
 - src/components/offline/SyncButton.tsx
 - src/components/work/WorkList.tsx
 - src/sw/sw.ts
 - scripts/cleanup-offline-op.ts
 - package.json
 - tests/e2e/offline-sync.spec.ts
 - tests/e2e/sync-api.spec.ts
 - tests/unit/sync-outcome.test.ts
tests:
 - tests/e2e/offline-sync.spec.ts (6 green, production build)
 - tests/e2e/sync-api.spec.ts (6 green)
 - npm test (805 passed)
---

## Prompt

ok next

(asked: commit/push? → owner: "Keep building, no commit")

(mid-turn) or ye sync khud hota rhe ga kia ?? ya normal chle ga ? or sirf internet ja kr ane pr khud sync hoga , baki internet pr normal flow chle ga ?

## Response snapshot

Owner chose to keep building with no commit.
- **Notifications:** not-applied rows are now addressed to Admin with bell text "Offline work not applied".
- **Sync tap:** saves all pages again.
- **Admin all-orders summary:** delta route /api/sync/orders + Dexie + offline search results; "Needs internet" note for Load more.
- **Admin → Users:** "Offline sync" column.
- **SW:** drops saved pages on activate and re-saves them on controllerchange (old-chunk problem). Administration/Reports now go through a NetworkOnly route so the calm fallback shows instead of Chrome's dino page.
- **Cleanup:** offline_op 90-day cleanup script (ran: 0 rows).
- **Reconnect:** checks at most ~10 s apart and on navigator.onLine (fixed a slow/flaky SC-003 path).
- **Tests:** e2e for the Sync button, all Admin pages offline, a refused action shown calmly, and the sign-out wipe. Learned that Packing has no Complete button (FR-026 moot from devices). Made the T001 navigation race-proof.
51 tasks done, 13 left.

## Outcome

- ✅ Impact: Feature complete for phase 1 on desktop Chrome; remaining work needs the tablet/deploy, old e2e fixes, final run, later phases.
- 🧪 Tests: offline e2e 6/6, sync API 6/6, unit 805
- 📁 Files: see list
- 🔁 Next prompts: Deploy + SM-T510 kiosk test (T001/T002/T052); T064 old e2e; later phases T055+.
- 🧠 Reflection: Two real bugs (dino page, 40 s reconnect wait) were found only by running full e2e on a production build.

## Evaluation notes (flywheel)
