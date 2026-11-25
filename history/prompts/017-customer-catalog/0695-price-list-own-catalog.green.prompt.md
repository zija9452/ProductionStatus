---
id: 0695
title: Price list own catalog
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["price-list", "catalog", "customer"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx (price list: own products and fabrics)
 - src/app/(staff)/app/administration/actions.ts (savePriceRow: own product only; an older row may keep its global one)
tests:
 - vitest 681 passed; tsc, eslint clean; DB: no price rows exist yet
---

## Prompt

prices me bhi usi ka catalog aye na customer ka , wrna to overwrite ho jaye ga

## Response snapshot

A customer's Price list now offers only that customer's own products and fabrics. The server also refuses a price for another customer's product or a global one. One exception: if an older row is already on a global product, it stays and can be edited, shown with "(Global)". There are no price rows in the DB yet, so nothing old is affected.

## Outcome

- ✅ Impact: prices follow the customer's own catalog
- 🧪 Tests: pass
- 📁 Files: 2
- 🔁 Next prompts: product cover/rename/delete placement; delete test data; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
