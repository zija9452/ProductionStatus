---
id: 1438
title: Invoice remove due date add advance
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","schema"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/invoice.ts
 - src/lib/db/schema/billing.ts
 - tests/unit/invoice.test.ts
 - drizzle/0127_invoice_no_due_date.sql
 - drizzle/0128_invoice_advance.sql
 - drizzle/meta/_journal.json
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run tests/unit/invoice.test.ts (5 pass)
---

## Prompt

- Payment is due 30 days after the invoice date by default. remove this logic and also remove overdue,. WHen we create an invoice . It would have fields : Invoice nmb , date , customer select, (Customer all pending orders that are not invoiced yet . advance, payemnt , all seclted orders amount , if kit so kit price apply, total , and generate invoice ? get it ? invoice like a professional us format like google ?

## Response snapshot

Asked 4 clarifiers; user chose: Advance = paid earlier (taken off) + Payment = received now; fixed lines (only shipping/discount added); statuses Paid / Partly paid / Unpaid; clean US-style invoice on screen and as PDF.
Done: removed DUE_DAYS, addDays, overdue status; added balanceDue(total, advance, paid) and invoiceStatus(total, advance, paid). Dropped invoice.due_on (0127), added invoice.advance >= 0 (0128); both applied. Tests updated. Memory updated with the form design; building the form waits for "start invoice".

## Outcome

- Impact: invoice model has no due date; advance supported.
- Tests: tsc pass; invoice unit tests 5/5 pass.
- Files: listed above.
- Next prompts: "start invoice" → server actions + create-invoice form + US-style invoice PDF.
- Reflection: split the drop and add into two migrations to avoid drizzle-kit's rename prompt.
