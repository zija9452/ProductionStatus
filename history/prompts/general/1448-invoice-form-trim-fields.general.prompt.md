---
id: 1448
title: Invoice form trim fields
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
 - src/components/billing/InvoiceForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/billing (pass)
---

## Prompt

advance or ye ek hi he na Payment, received now ($) (Optional) to ye remove kr do

Note (Optional) remove it ,

Orders to invoice
Choose the customer first. ye show hi na hon , jb order choose kren ge to wofields khud a jayen

## Response snapshot

Removed the "Payment, received now" field and its "Paid by" choice (Advance covers money already paid; later payments go through Record payment). Removed the Note field. "Orders to invoice" now shows only after a customer is chosen (no "Choose the customer first" line), and Shipping, Discount, Advance and the totals box appear only once an order is ticked. Server still accepts payment/note (unused by the form).

## Outcome

- Impact: shorter form that grows step by step.
- Tests: tsc, eslint pass.
- Next prompts: browser test.
- Reflection: the first edit was saved even though the tool call showed as rejected; checked the file before redoing it.
