---
id: 0703
title: Customer fabric with GSM
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "gsm", "portal", "order-form"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/products.ts (FabricChoice, fabricLabel)
 - src/lib/admin/queries.ts (orderFabrics → {name, gsm}; ownFabricGsm)
 - src/components/requests/OrderWizard.tsx (fabric dropdown and review show "Polyzone 160 GSM")
 - src/app/(portal)/portal/[tab]/page.tsx (customer Price list shows GSM)
 - src/app/(portal)/portal/[tab]/new/page.tsx, src/app/(staff)/app/new-order/page.tsx
 - tests/unit/products.test.ts
tests:
 - vitest 682 passed; tsc, eslint clean
---

## Prompt

ok , pehle to customer ko fabric anme k sath gsm bhi kro , jese is trha nazar aye , polyzone 160 GSM

## Response snapshot

The customer now sees fabrics as "Polyzone 160 GSM":
- the order form's Fabric dropdown, the same in Admin's Add Order;
- the order's review step;
- the portal's Price list.

The order still saves only the fabric name, so production, reports and old orders are unchanged. A fabric without a GSM shows just its name.

## Outcome

- ✅ Impact: GSM visible with the fabric
- 🧪 Tests: pass
- 📁 Files: as listed
- 🔁 Next prompts: the weight calculator; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
