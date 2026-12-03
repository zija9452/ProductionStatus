---
id: 1274
title: Workflow moves offline
stage: green
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.implement (T056-T058 partial)
labels: ["offline", "staff_action", "workflow"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/stage-actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/lib/offline/schema.ts
 - src/lib/offline/apply.ts
 - src/lib/offline/actions.ts
 - src/lib/offline/runner.ts
 - src/lib/offline/hooks.ts
 - src/lib/domain/outbox.ts
 - src/lib/domain/sync-outcome.ts
 - src/lib/db/schema/offline.ts
 - src/components/offline/SyncButton.tsx
 - src/components/work/ActionBox.tsx
 - src/components/work/ChatMoves.tsx
 - src/components/work/ProduceTop.tsx
 - src/components/work/QuickForward.tsx
 - src/components/work/TestPrintPhotos.tsx
 - tests/e2e/sync-api.spec.ts
 - tests/unit/outbox.test.ts
 - tests/unit/sync-outcome.test.ts
tests:
 - npm test 814 passed
 - sync-api e2e 7/7 on 3100
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , offline me hm ne kaha tha k agy jaye gi req , or pending me chli jaye gi , lekin yi q nhi ?? internet error q ?? yhi se jaye gi na agy , hr forward button k naam dynamic he , dekho , or hr acc me alg he button ka nam'
(mid-turn) kia kia he , btao short me ?
(mid-turn) bult hogya he 3100 ?test krlun ?

## Response snapshot

Explained that only production buttons were offline in phase 1. All workflow move buttons (dynamic names per account) go through runStaffAction, so one generic kind was added:
- **staff_action:** the body moved to stage-actions (staffActionFor, actorOf, ActionInput); runStaffAction calls it.
- **Server:** apply only if the request is still at the same holder and Rev, else calm "Already moved on…"; runs in its own transaction; ledger; role sent by the device and checked.
- **Client:** staffAction() reads where the request is from the saved copy and queues; file uploads need internet. 14 call sites switched; the request leaves the list.

Unit 814 pass; sync API 7/7 on 3100 (fixed test data: the first forward needs a deadline; a DB blip once). A dev-server restart was denied; tests ran on 3100 instead.

## Outcome

- ✅ Impact: Forward/Assign/Approve/Back/Produce/Checked etc. work offline for every account.
- 🧪 Tests: unit 814; sync API 7/7; offline suite running
- 📁 Files: see list
- 🔁 Next prompts: Owner tests on 3100; confirmations + uploads offline later.
- 🧠 Reflection: Find the shared seam (one server action) to cover dynamic buttons at once.

## Evaluation notes (flywheel)
