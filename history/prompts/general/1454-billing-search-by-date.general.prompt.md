---
id: 1454
title: Billing search by date
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","search"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/billing/queries.ts
 - src/components/billing/BillingView.tsx
 - src/components/billing/InvoiceForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (billing, pass)
 - read-only SQL check of the date match on Neon
---

## Prompt

date se kese search krwana he .Dec 9, 2026?

## Response snapshot

Search only matched order no. and customer, so a date found nothing. Added date matching on the server: the date as the lists show it (to_char 'Mon FMDD, YYYY', orders in Pakistan time), so "Dec 9", "Dec 9, 2026" or "Dec" work on Invoices, Not invoiced yet, Payments and the new invoice's order picker. Placeholders now say "or date (Dec 9)".

## Outcome

- Impact: search by date works as typed from the list.
- Tests: tsc, eslint pass; SQL checked.
