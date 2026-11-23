---
id: 0081
title: Order deadline required
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["order","wizard","validation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order.ts
 - tests/unit/order.test.ts
 - src/lib/requests/schemas.ts
 - src/components/requests/OrderWizard.tsx
 - src/components/work/WorkList.tsx
 - src/lib/requests/excel.ts
 - tests/e2e/order-request.spec.ts
tests:
 - vitest 240 passed (2 new); tsc, eslint clean
---

## Prompt

Needed by (Optional) ye Deadline kro ise order me , or ye optionsl nhi hoga

## Response snapshot

Order wizard field renamed "Deadline" and required (date input with min = today). validateOrderStep (also run on the server at submit) now returns "Choose the deadline for this order." when empty and "The deadline can't be in the past." when before today; zod OrderSubmit requires a date. Staff panel and Excel show "Deadline" for orders (mockups keep "Needed by"). Unit + e2e tests updated.

## Outcome

- Impact: every new order has a deadline
- Tests: unit pass; e2e updated not run
- Files: listed above
- Next prompts: none
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
