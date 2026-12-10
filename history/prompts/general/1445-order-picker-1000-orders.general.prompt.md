---
id: 1445
title: Order picker for 1000+ orders
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","search","scale"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/billing/queries.ts
 - src/app/(staff)/app/billing/actions.ts
 - src/components/ui/MultiPick.tsx
 - src/components/billing/InvoiceForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (billing + MultiPick, pass)
 - npx vitest run tests/unit (pass)
 - read-only SQL check of billablePage/billableCurrencies filters on Neon (pass)
---

## Prompt

multiple search picker me 1000+ orders hue to ? done kahn aye ga in sb k neeche ?

## Response snapshot

Found the list was capped at 500. Replaced it with server search: billablePage (customer + currency, order no. search, 50 per page, oldest first) and billableCurrencies. MultiPick now takes query/onQuery/total/loading/onEnd: loads the next 50 when scrolled to the end, shows "Showing 50 of 1,240 · scroll for more". "N ticked · Done" moved to a sticky bar at the top of the list. Ticked orders are kept whole so they stay ticked across searches and pages. Currency is locked once orders are ticked.

## Outcome

- Impact: works for any number of orders; Done always visible.
- Tests: tsc, eslint, unit tests pass; SQL checked.
- Next prompts: browser test.
- Reflection: the 500 cap was a hidden bug the question surfaced.
