---
id: 0047
title: Staff chat channels
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["conversation","channels","incharge","designer","action-box"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
 - src/lib/db/schema/request.ts
 - drizzle/0018_message_channels.sql
 - src/lib/requests/queries.ts
 - src/lib/requests/workflow.ts
 - src/lib/domain/request.ts
 - src/lib/domain/notifications.ts
 - src/lib/domain/nav.ts
 - src/lib/domain/mockup-flow.ts
 - src/lib/domain/order-flow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/StaffChat.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/ActionBox.tsx
 - tests/unit/mockup-flow.test.ts
 - tests/unit/order-flow.test.ts
 - tests/unit/nav.test.ts
 - tests/e2e/mockup-workflow.spec.ts
 - tests/e2e/staff-access.spec.ts
 - PROGRESS.md
tests:
 - tsc, eslint clean; vitest 219 passed; e2e updated not run
---

## Prompt

ok , or short me flow btao start se , like im a non tech person sirf flow
(mid-turn) kia kr rhe hInstructions for the designer, or your query for admin in dono ko alg alg krna he chst box ko admin and designers k liye , ye kia /
(mid-turn) kia kiya he ? flow to btao
(mid-turn) waiting for me ki jga is ka nam bhi inbox ho
(mid-turn) back to admin ka button hta do na ab

## Response snapshot

Explained the mockup and order flow in plain words. Built separate chats per pair (customer↔Admin, Admin↔Incharge, Incharge↔Designer) with a channel column (migration 0018, old internal notes moved to Admin↔Incharge), per-viewer filtering of messages and files on the server, sendStaffMessage action, StaffChat boxes that also show move notes between the same two people, Admin bell on Incharge messages. Action box: one purpose per note field, separate "Why are you sending it back?" reason; Incharge "Back to Admin" removed (mockups and orders); Incharge "Waiting for me" renamed Inbox.

## Outcome

- Impact: each pair talks in its own box; customer chat stays Admin-only
- Tests: unit 219 pass; e2e updated not run
- Files: listed above
- Next prompts: run e2e, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS (unit)
- Prompt variant (if applicable): n/a
- Next experiment: n/a
