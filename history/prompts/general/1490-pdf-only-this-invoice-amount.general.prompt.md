---
id: 1490
title: PDF only this invoice amount
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","pdf","balance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/invoice-pdf.ts
 - src/components/billing/InvoiceDetails.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run tests/unit/invoice-pdf.test.ts (pass)
---

## Prompt

772 , or andar complete 1750 a rha he , is trha na ho , ye to confusing he ? nhi ?pdf me sirf usi ki amount aye , or prev bs side panel me rhe , me btati hun k is ka krna kia he

## Response snapshot

PDF: removed Previous balance and the combined total; top amount and last line are "Amount due" = this invoice's balance only. Invoice side panel (Admin) now shows Previous balance and "Customer owes in all" under Balance due. New-invoice form keeps its Previous balance fields. Waiting for the owner's decision on what to do with previous balance.

## Outcome

- Impact: PDF shows one consistent amount.
