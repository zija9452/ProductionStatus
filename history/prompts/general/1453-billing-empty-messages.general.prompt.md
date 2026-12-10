---
id: 1453
title: Billing empty messages
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","empty-state","search"]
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

Every order is invoiced not is this section , kch is trha likho , aesa customer jo exist hi nhi krta us pr bhi ye a rha he

## Response snapshot

Empty messages on all three Billing tabs now depend on the search and date chip: a search with no result says "No orders match “xyz” this month" + "Check the spelling, or try another order number, customer or date."; no search says "No orders waiting for an invoice this month" + "Choose “All” to see older ones." (same for invoices and payments). "Every order is invoiced" is gone.

## Outcome

- Impact: correct message for a customer that doesn't exist.
- Tests: tsc, eslint pass.
