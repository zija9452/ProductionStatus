---
id: 0688
title: Customer catalog implement
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "customer", "fabric", "width-height", "migration"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/017-customer-catalog/spec.md (new)
 - drizzle/0102_customer_catalog.sql (+ meta; applied to the Neon DB)
 - src/lib/db/schema/catalog.ts (customer_id on category/article/fabric, fabric.gsm, style.sizes, panel_size table)
 - src/lib/admin/queries.ts (ownedBy scope, listPanelSizes, orderFabrics; listCustomerSpecs removed)
 - src/lib/admin/schemas.ts (owner, GSM, sizes, PanelSizes; CustomerChart removed)
 - src/app/(staff)/app/administration/actions.ts (owner-scoped saves, savePanelSizes, stale cells pruned; customer chart actions removed)
 - src/components/admin/PanelSizesAdmin.tsx (new), StylesAdmin.tsx, FabricsAdmin.tsx, CategoriesAdmin.tsx; CustomerSizeSpecs.tsx deleted
 - src/lib/domain/nav.ts, administration pages (Catalog · Fabrics · Width & Height tabs, global Width & Height section)
 - src/lib/requests/products.ts, create-order.ts, master-order.ts, portal actions and new pages, new-order page (visibility)
 - tests/unit/admin-schemas.test.ts, tests/unit/access.test.ts
tests:
 - vitest full suite 676 + new schema tests pass; tsc clean; eslint clean on changed files
 - DB integration script: customer A sees only its catalog, B none, Admin Add Order own + global, global lists exclude customer rows, stale panel cell hidden; test rows deleted
---

## Prompt

width height meter me hogi , ok start kro , or mere current category me , ye sb effect to nhi kre ga , jo mera code he , qk wo complete hogya he na shipment tk , to ye sb isi logic k compatible bhi krna he

(during the work) best practice pr bna ahe
(during the work) kia kiya he ??

## Response snapshot

Wrote spec 017. Built the customer catalog on the same tables with an owner (`customer_id`, null = global), so every order, filing, production and shipment path keeps working, because they use product ids and names.
- Customer page tabs are now Catalog (the Styles list scoped to the customer, with category → product → style → panels → sizes → size specs → mockup → real piece), Fabrics (GSM required) and Width & Height (a panels × sizes grid in meters). Size specs was removed.
- Global Admin gets sizes, GSM and a Width & Height section.
- In the portal a customer sees only their own catalog and fabrics. Admin's Add Order shows the customer's own, then global. The server also checks that a customer can only order or mockup from their own catalog.
- Migration 0102 is additive and has been applied. Not deployed or committed.

## Outcome

- ✅ Impact: customer-owned catalog end to end
- 🧪 Tests: pass
- 📁 Files: as listed
- 🔁 Next prompts: build catalogs for real customers; deploy; whether master order should offer customer catalogs
- 🧠 Reflection: a regex removal over-matched PriceRow; caught in the diff review and restored

## Evaluation notes (flywheel)

- Failure modes observed: a greedy regex deleted an extra schema block (restored before tests)
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
