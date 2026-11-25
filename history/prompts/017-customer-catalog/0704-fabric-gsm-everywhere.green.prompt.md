---
id: 0704
title: Fabric GSM everywhere
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "gsm", "order", "snapshot"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/create-order.ts (line keeps "Polyzone 160 GSM")
 - src/lib/requests/master-order.ts (same for master orders)
 - src/app/(portal)/portal/[tab]/new/page.tsx, src/app/(staff)/app/new-order/page.tsx (last order's fabric matched by name or label)
tests:
 - vitest 682 passed; tsc, eslint clean (not tried end to end with a real order)
---

## Prompt

or yhi fabric sb jga isi trha aye ga na ?? puray oprder me ?? each and every jga pd , designing , or shipment , sb jga

## Response snapshot

When an order is made, from the portal, Admin's Add Order or a master order, its line now keeps the fabric with its GSM as one text, "Polyzone 160 GSM". Every place that already shows the order's fabric therefore shows the GSM with no further change: the job sheet/PD, designing, filing, production stages, shortfalls, packing, shipment, the Pending and Shipment reports and Excel. It is the GSM at the time of ordering, so a later change does not alter old orders. Orders made before this keep just the name. "Same as your last order" still works, since it matches by name or label.

## Outcome

- ✅ Impact: GSM shown through the whole order flow
- 🧪 Tests: unit pass; no end-to-end order placed
- 📁 Files: as listed
- 🔁 Next prompts: place a test order to see it; weight calculator; commit/deploy
- 🧠 Reflection: keeping the label on the line beats changing every screen, and freezes the GSM as ordered

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
