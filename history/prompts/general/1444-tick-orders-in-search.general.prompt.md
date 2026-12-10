---
id: 1444
title: Tick orders inside search list
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","form","search","multi-select"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/MultiPick.tsx
 - src/components/billing/InvoiceForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (billing + MultiPick, pass)
---

## Prompt

usi me search me tick a jaye na ?? nhi ??

## Response snapshot

Yes. Added MultiPick (src/components/ui/MultiPick.tsx): a search list in the SelectOrCreate style with a tick box on each row; it stays open while ticking several, the field shows "N ticked", keyboard ↑↓ + Enter/Space ticks, a Done button closes it. The invoice form's "Orders to invoice" now uses it (order · date · pcs, amount on the right); the selected-orders table with ✕ and Clear all stays below.

## Outcome

- Impact: tick many orders straight in the search.
- Tests: tsc, eslint pass.
- Next prompts: browser test.
- Reflection: no existing multi-select in the app, so a small reusable one was added.
