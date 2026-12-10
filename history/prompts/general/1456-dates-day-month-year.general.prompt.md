---
id: 1456
title: Dates day month year only
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","dates","search"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/billing/queries.ts
 - src/app/(staff)/app/billing/actions.ts
 - src/components/billing/BillingView.tsx
 - src/components/billing/InvoiceForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (billing, pass)
 - npx vitest run invoice + invoice-pdf tests (6 pass)
 - read-only SQL check of the date search on Neon
---

## Prompt

    Date    Pieces    Amount    Status    Actions
OR-00002    ss sports    Dec 9, 2026    32    $512.00    Not invoiced    View
OR-00001    ss sports    Dec 9, 2026

date , month . year

same isi trha search ka ho bs, nothing fallback and else

## Response snapshot

Screen dates in Billing (lists, order picker, invoice panel, payments, history notes) now show day, month, year: "09 Dec 2026" (dayDate, en-GB). The invoice PDF keeps the US style. The date search now uses only that same format ("DD Mon YYYY"): "09 Dec 2026", "09 Dec", "Dec 2026", "Dec", "2026" match; "Dec 9, 2026" and "9/12/2026" no longer do. Placeholders say "(09 Dec 2026)".

## Outcome

- Impact: one date format on screen and in search.
- Tests: tsc, eslint, invoice tests pass; SQL checked.
