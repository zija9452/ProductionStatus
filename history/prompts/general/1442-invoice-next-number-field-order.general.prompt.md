---
id: 1442
title: Invoice next number and field order
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","form"]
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
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (billing files, pass)
---

## Prompt

Invoice no. (server k bd wala show krwa lo , agr wo nmb ho saved pr to usse agy wala de dena inv me , ruky na bs inv, date , customer

## Response snapshot

Added nextInvoiceCode() (peeks invoice_code_seq like nextShipmentCode), shown in the read-only Invoice no. field. Save still takes nextval, so if the shown number was taken it gets the next one and never stops; the toast then says "INV-x was taken just now, so this invoice is INV-y". Field order now Invoice no., Date, Customer.

## Outcome

- Impact: invoice number visible before saving, never blocks.
- Tests: tsc, eslint pass.
- Next prompts: browser test of Billing.
- Reflection: same pattern as Shipment ID.
