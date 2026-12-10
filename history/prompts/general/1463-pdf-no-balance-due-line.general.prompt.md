---
id: 1463
title: PDF without balance due line
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/invoice-pdf.ts
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run tests/unit/invoice-pdf.test.ts (pass)
---

## Prompt

Balance due (USD) $948.00 ye bhi remove

## Response snapshot

Removed the "Balance due" line from the PDF totals. The totals now end with Previous balance (only when there is one) and a highlighted "Total amount due" (this invoice's balance + previous).

## Outcome

- Impact: one final amount on the invoice.
