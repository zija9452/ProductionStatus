---
id: 1462
title: Invoice order column
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","pdf","lines"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/invoice.ts
 - src/lib/reports/invoice-pdf.ts
 - src/components/billing/InvoiceDetails.tsx
 - tests/unit/invoice.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run invoice + invoice-pdf tests (7 pass)
 - sample PDF rendered and checked
---

## Prompt

description se pehle order id aye gi k pta to chel

(mid-turn) Orders: OR-00001, OR-00002 yhn se remove ho jaye

## Response snapshot

Added lineOrder() (domain): an article line's part code (OR-00002-1), a rush line's order, a kit's order; the rest of the text is the description. The PDF table and the invoice side panel now have an "Order" column before Description. Removed the "Orders: OR-00001, OR-00002" line under the Amount due on the PDF. Test added for lineOrder.

## Outcome

- Impact: each line shows its order; header cleaner.
