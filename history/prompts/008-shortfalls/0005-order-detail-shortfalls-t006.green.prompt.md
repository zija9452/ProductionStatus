---
id: 0005
title: Order detail shortfalls T006
stage: green
date: 2026-10-24
surface: agent
model: claude-opus-5-5
feature: 008-shortfalls
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["shortfalls", "order-detail", "lists"]
links:
  spec: specs/008-shortfalls/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/WorkList.tsx
 - tests/e2e/shortfalls.spec.ts
 - specs/008-shortfalls/tasks.md
 - PROGRESS.md
tests:
 - tests/e2e/shortfalls.spec.ts (3 tests, together)
 - npm test (175 unit tests)
---

## Prompt

ok nexr'

(during the turn) kia hua he >?
(during the turn) kia hua ?

## Response snapshot

T006: Shortfalls column in staff request lists (count, cancelled left out), order detail "Shortfalls" field
(count · mistake departments) and a shortfalls table (#, Piece, Qty, Mistake by, Status Merged / Moved / At <holder>).
The e2e merge test now checks the orders list column and the detail. A strict-mode locator and a sidebar-count
assertion that depended on the previous test's shortfall were fixed in the test; all 3 shortfall e2e pass together.

## Outcome

- ✅ Impact: T006 done
- 🧪 Tests: 3/3 shortfall e2e, 175 unit, tsc, eslint pass
- 📁 Files: see list
- 🔁 Next prompts: T007 dispatch-blocked and child shortfall e2e
- 🧠 Reflection: e2e tests sharing a DB must not assert exact sidebar counts

## Evaluation notes (flywheel)

- Failure modes observed: test-order dependency in a sidebar count assertion
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, vitest PASS, playwright shortfalls PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
