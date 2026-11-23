---
id: "0113"
title: "Order sheet form, no sizes only"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order", "wizard", "sheet"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/components/requests/SheetForm.tsx
  - src/components/requests/OrderWizard.tsx
  - src/lib/domain/sheet.ts
  - src/lib/domain/order.ts
  - src/lib/requests/schemas.ts
  - tests/unit/order.test.ts
tests:
  - npm test (273 passed), tsc, eslint
---

## Prompt

ok , orderform me customer k download template ka button usi section k top right me ho
(then) sizes only ka section remove kr do , hm file ya pics lee hen , manual nhi lete is trah , manual entry krni he to hamra template ka form dikhao , k wo fill kren , ya apni excel de den .
(then) ok
(then) upload pic ka option hi na krho, masle hen is me filhal

## Response snapshot

Download template moved to the order sheet section's top right (upload mode only). "Sizes only" removed: the section
offers "⬆ Upload Excel" or "✍ Fill the form" — the J&S template as a table (Size select, Front/Back Name/Number;
"+ More columns" for sleeves and logos; + Add row / ✕), pieces and size chips counted live, saved like an uploaded
sheet ("Filled online", only used columns). Every form row needs a size. Server accepts only names-and-numbers sheets;
old saved drafts with Sizes only restart that sheet. Picture upload not offered (owner).

## Outcome

- Impact: every order has names and numbers; customers without Excel can type them in.
- Tests: unit 273 pass; not tried in the browser by the agent.
