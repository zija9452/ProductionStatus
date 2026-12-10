---
id: 1450
title: Not invoiced View button
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/billing/BillingView.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/billing (pass)
---

## Prompt

Order    Customer    Date    Pieces    Amount    Status    Actions
OR-00002    ss sports    Dec 9, 2026    32    $512.00    Not invoiced    Invoice
OR-00001    ss sports    Dec 9, 2026    32    $442.00    Not invoiced    Invoice yhn invoice ki jga view button do , jo k pdf me a jaye

## Response snapshot

In Billing → Not invoiced yet, replaced the "Invoice" button with "View", which opens that order's price summary PDF (/api/price-summary) in the PDF viewer. Invoices are made with "+ New invoice".

## Outcome

- Impact: one small UI change.
- Tests: tsc, eslint pass.
