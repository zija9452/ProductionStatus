---
id: 1561
title: Order discount whole or per piece
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["compensation","discount","billing","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

Discounted │ When chosen, two more fields appear: Discount type (Percentage / Flat amount) and the Discount       │
│            │ amount , whole order pr lge gi ya per piece pr?

## Response snapshot

Checked the code: the order's Discounted compensation is only saved and shown as a label (orderTypeLabel in All Orders, the Pending and Shipment reports, e.g. "New Order · Discounted 10%" / "Rs 500"). It is not applied to any price: not per piece, not to the whole order. Price summaries and invoices do not read it; the invoice has its own separate manual Discount line (billing/actions.ts:104). Asked the user how it should work: % on the whole order total, flat on the whole order, or per piece; and whether it should flow into the price summary / invoice automatically.

## Outcome

- Impact: explanation; decision pending
- Tests: none
- Files: none
- Next prompts: apply order discount in billing if the user chooses
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
