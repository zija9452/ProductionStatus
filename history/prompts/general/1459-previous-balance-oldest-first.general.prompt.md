---
id: 1459
title: Previous balance and oldest-first payments
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","balance","payments","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/billing/queries.ts
 - src/app/(staff)/app/billing/actions.ts
 - src/components/billing/InvoiceForm.tsx
 - src/components/billing/BillingView.tsx
 - src/components/ui/DataTable.tsx
 - src/lib/reports/invoice-pdf.ts
 - tests/unit/invoice-pdf.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (billing, DataTable, lib, pass)
 - npx vitest run tests/unit (69 files, 861 tests pass)
 - sample PDF rendered and checked
---

## Prompt

customer remaining balance bhi to aye ga na , wo bhi do , jo k add hoga bill me , ye kahn show krwana hen ?

ok

(mid-turn) scroll up krne se ye save or cancel uper or neeche ho rhe hen

(mid-turn) ye balanace aye ga jo invoice bni hen us se, or customer jitna pay krta jaye ga minus hota jaye ga ye balance, to ab ? ye kahn kese maintain kren ? or is ki ui ? kia honi chahiye he??

## Response snapshot

Explained double counting; user agreed to "shown under, not added in". Built: customerDue (sum of unpaid invoice balances per currency) and previousDue (invoices before this one) on the server; the form shows locked "Previous balance" and "Total amount due" after Total; the PDF shows Balance due, Previous balance, Total amount due (and the big Amount due on top includes it). Record payment now pays the customer's oldest unpaid invoice first, split into a payment row + history line per invoice, capped at what the customer owes in all; the dialog shows "Owes in all" with a note. Cancel/Save moved out of the scrolling area into a new DetailPanel `footer` (fixed bar), removing the sticky trick that moved on scroll. Answered the ledger question: the balance is worked out from invoices and payments, not stored; proposed a customer Statement (ledger) as the UI.

## Outcome

- Impact: customer's full balance visible on form and invoice; payments clear old debt first; buttons fixed.
- Tests: all pass; PDF checked.
- Next prompts: user to choose the Statement/ledger UI.
