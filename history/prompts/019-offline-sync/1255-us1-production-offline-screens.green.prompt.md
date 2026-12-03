---
id: 1255
title: US1 production offline screens
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.implement (US1, US2 button)
labels: ["offline", "optimistic-ui", "shortfall", "service-worker", "e2e"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/actions.ts
 - src/lib/offline/details.ts
 - src/lib/offline/hooks.ts
 - src/lib/offline/pages.ts
 - src/lib/offline/pictures.ts
 - src/sw/sw.ts
 - src/components/offline/SyncButton.tsx
 - src/components/offline/OfflineSession.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/ShortfallList.tsx
 - src/components/work/ShortfallForm.tsx
 - src/components/work/SfTop.tsx
 - src/components/work/StageTop.tsx
 - src/lib/domain/request.ts
 - src/app/(staff)/app/layout.tsx
 - tests/e2e/offline-sync.spec.ts
 - tests/unit/offline-pages.test.ts
tests:
 - tests/e2e/offline-sync.spec.ts (2 tests, 3 runs green on production build)
 - tests/e2e/sync-api.spec.ts (6 green)
 - npm test (804 passed)
---

## Prompt

agy

## Response snapshot

Built US1:
- Details: saved on the device and loaded offline; the work page's details and shortfall-form lists are warmed in the background.
- Optimistic overlay: hides orders and shortfall cards the device sent; new offline shortfalls show "code after sync".
- Offline buttons: Complete (all stage forms via StageTop submit), shortfall card "next" and Report shortfall go online first, else to the pending list after the same local checks.
- SW "warm" message saves every menu page (Administration/Reports excluded; marked as prefetch so the proxy never switches an Incharge + Designer's role).
- App-wide offline picture placeholder that restores on reconnect; calmer shared NET_ERROR; "Offline · updated HH:MM" beside the Sync button.
- A React compiler lint false positive in ShortfallList was found by bisecting and suppressed with a reason.

T036 e2e (offline Complete → hidden, badge 1, survives reload → back online → moved once with the offline note) passed 3/3. 804 unit tests pass. The 3 remaining lint problems are in untouched files.

## Outcome

- ✅ Impact: The production floor works offline end to end (desktop Chrome, production build).
- 🧪 Tests: offline e2e 3/3; sync API 6/6; unit 804
- 📁 Files: see list
- 🔁 Next prompts: US3 other accounts read-only + Admin all-orders summary; US4/US5 checks; deploy for the SM-T510 kiosk test.
- 🧠 Reflection: Passing form submit from StageTop kept the shared forms untouched for shortfalls.

## Evaluation notes (flywheel)
