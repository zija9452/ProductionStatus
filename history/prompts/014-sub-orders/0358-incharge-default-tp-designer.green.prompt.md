---
id: 0358
title: Incharge default test print designer
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","assign","designer","default"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TestPrintCard.tsx
 - src/components/work/QuickForward.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

you asked for changes, we are making a new one ye line na aye
incharge k pas by default wo designer select aye jis ne pehle test print rev diye the, or is k order k wakt bhi whi designer by default rhe jis ne test print dia or approived hiogya

## Response snapshot

Removed the line. Incharge's "Assign To..." on an order now defaults to the order's designer (who made the test
print), for a new TP Rev and for the full order after approval; else the first designer as before.
