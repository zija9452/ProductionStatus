---
id: 1464
title: Invoice lines sorted by order
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","lines","sorting"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/invoice.ts
 - tests/unit/invoice.test.ts
tests:
 - npx vitest run tests/unit/invoice.test.ts (7 pass)
 - npx tsc --noEmit (pass)
---

## Prompt

(pasted PDF lines: OR-00002 kit lines first, then OR-00001-1, OR-00001-2 …)

 ye order is me bura lg rha he kia aese 00001-1??

## Response snapshot

draftLines now sorts lines by order number (numeric), then kits, then articles by part number (-1, -2), then rush, keeping size groups in their made order. Test added. Explained OR-00001-1 = order OR-00001, article 1; offered showing only the order number instead.

## Outcome

- Impact: new invoices list lines in order; saved invoices keep their saved order.
