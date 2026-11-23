---
id: "0115"
title: "Qty column in order sheets"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order", "sheet", "template", "qty"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - public/Standard_Order_Template.xlsx
  - src/lib/domain/sheet.ts
  - src/lib/domain/order.ts
  - src/components/requests/SheetForm.tsx
  - src/components/requests/OrderWizard.tsx
  - src/app/(portal)/portal/[tab]/actions.ts
  - tests/integration/template.test.ts
  - tests/unit/sheet.test.ts
tests:
  - npm test (274 passed), tsc, eslint
---

## Prompt

or us excel me qty ka option bhi to dalo , us me nhi tha
(then) [pasted "1 pieces" block] ye alg se na likho
(then) qty or size dalna lazmi he.

## Response snapshot

Template: new "Qty" column B after Size (header style, widths, text-format number columns, frozen header and the
A2:S2 title merge checked), example rows Qty 1 plus a "DUMMY" row of 3, READ ME says Size and Qty are both required.
Parser reads Qty/Quantity/Pcs/Pieces; a row counts its Qty; Qty must be a whole number 1–500 (required when the sheet
has the column; a customer's own Excel without the column counts each row as 1); limit 2000 pieces. Form has a Qty
box (required with Size); the big pieces block under the form is gone, the total sits next to its buttons. On submit
rows are expanded to one row per piece for staff and production (no Qty column there).

## Outcome

- Impact: identical pieces need one row; staff still get one row per piece.
- Tests: 274 pass; not tried in the browser by the agent.
