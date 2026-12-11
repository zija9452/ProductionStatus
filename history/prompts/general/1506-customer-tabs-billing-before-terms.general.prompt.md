---
id: 1506
title: Customer tabs billing before terms
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["admin","customers","navigation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/nav.ts
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run (867 pass)
---

## Prompt

Customers



‹ All customers
ss sports
ss@gmail.com
Details
Catalog
Fabrics
Price list
Rush Charges
Terms
Billing

 billing then terms

## Response snapshot

Swapped CUSTOMER_TABS order so Billing comes before Terms on a customer's page in Administration → Customers.

## Outcome

- ✅ Impact: Tab order is Details, Catalog, Fabrics, Price list, Rush Charges, Billing, Terms.
- 🧪 Tests: tsc and unit tests pass.
- 📁 Files: nav.ts
- 🔁 Next prompts: none
- 🧠 Reflection: One-line reorder.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
