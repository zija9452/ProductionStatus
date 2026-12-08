---
id: 1401
title: Global catalog with customer switch
stage: green
date: 2026-12-08
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "customer-catalog", "size-specs", "fabrics", "migration"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/017-customer-catalog/spec.md
 - drizzle/0115_customer_style_fabric.sql
 - src/lib/db/schema/catalog.ts
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/components/admin/CustomerCatalogAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/lib/requests/products.ts
 - src/lib/requests/create-order.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(staff)/app/new-order/page.tsx
 - src/components/work/FabricUse.tsx
 - src/lib/domain/nav.ts
 - tests/unit/admin-schemas.test.ts
 - tests/unit/access.test.ts
tests:
 - npx vitest run (832 passed)
 - npx tsc --noEmit (clean)
 - eslint on changed files (0 errors)
---

## Prompt

delete kr do ss sports ka , global ka hi rhen , again dal den ge test data he , leki ye bd me specs overwrite to nhi hon ge ? qk or bhi customers hon ge bd me , fabrics bhi global rhen phr active disable k sath by default disable , or size spec k baghair nhi ho skta he active

## Response snapshot

Implemented: tables customer_style and customer_fabric (no row = off), migration 0115 applied. The global style form no longer has size specs, and saveStyle no longer touches customers' specs. The customer page tabs are now Details, Catalog, Fabrics, Price list and Terms. Catalog lists every global style with its details read-only, then the customer's own size specs, then Active (refused without a spec). Fabrics lists every global fabric with Active. The portal, order and mockup checks and the price list use only what is switched on; Admin's Add Order offers every global style and fabric. Removing a spec that was sent with a request is refused. The ss sports own catalog was deleted (2 products, 1 category, 1 style, 3 fabrics, 4 docs and their Cloudinary files). Answer: specs never overwrite, because each row carries customer_id + style_id.

## Outcome

- ✅ Impact: one global catalog, switched on per customer with own specs
- 🧪 Tests: 832 unit tests pass; tsc clean; changed files lint clean
- 📁 Files: 17 files plus 1 migration
- 🔁 Next prompts: browser check of customer Catalog/Fabrics tabs; master order "(Global)" label
- 🧠 Reflection: link tables kept the change small; order history untouched

## Evaluation notes (flywheel)

- Failure modes observed: none in tests; UI not checked in a browser
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): e2e for switch-on-with-spec
