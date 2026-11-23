---
id: 0314
title: Order tiles show ordered status
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-wizard","ordered-status","filter"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

order req pr , jb mockup aty hen to ye bhi aya kren na , k ye design ka order de dia he , again addon deni he kia ? is trha se , qk pta hi nhi chl rha kis ka order de dia  or baki kis ka

## Response snapshot

approvedMockups now returns orderedIn (open, non-cancelled orders, part OR-n-k counted as OR-n) next to deliveredIn.
Order wizard "Choose mockups" tiles: design pill (Approved / Design pending) plus a line "Ordered in OR-…",
"Delivered in OR-…" or "Not ordered yet"; New order shows chips All / Not ordered yet / Already ordered.
