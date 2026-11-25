---
id: 0689
title: Test catalog and Add Order labels
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "dummy-data", "add-order"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/products.ts (CatalogProduct.global)
 - src/app/(staff)/app/new-order/page.tsx (global products labelled "(Global)")
 - dev DB: DUMMY Lions FC own catalog (Football → Jersey/Shorts, 2 styles, 8 width/height cells, 2 fabrics with GSM)
tests:
 - vitest 679 passed; tsc clean
---

## Prompt

dmin ka Add Order: pehle customer ka apna catalog, phir global. , mtlb admin ko dono show hon ge na usi me? or fabric bhi ? or ye kese hoga ?? test data add kr o zara, or shipmenet wala kia ?

## Response snapshot

Yes, both show in the same dropdown in Admin's Add Order: the customer's own products first, then the global ones, now labelled "(Global)". Fabrics are one list too, the customer's own first and then the global ones (a fabric is saved on the order by its name). The customer's portal shows only their own.

Added a test catalog for DUMMY Lions FC:
- Football → Jersey (Crew Neck Jersey: 5 panels, S–XL, 8 width/height cells filled) and Shorts (4 panels, S–XL, no sizes filled).
- Fabrics Interlock 160 and Dri-fit Mesh 140.
- No mockup or size spec files yet.

Explained the master order: Admin enters, from Shipment, an order made outside the portal. Its product and fabric lists are global only for now. Asked whether it should also show the chosen client's own catalog.

## Outcome

- ✅ Impact: test data to look at; global entries marked in Add Order
- 🧪 Tests: pass
- 📁 Files: as listed
- 🔁 Next prompts: master order choice; delete test data; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
