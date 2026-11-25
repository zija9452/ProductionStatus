---
id: 0690
title: Catalog chips and master order
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "chips", "master-order", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/CatalogSection.tsx (new: chips + views, shared by global and customer)
 - src/lib/domain/nav.ts (one "catalog" section; CATALOG_VIEWS; OLD_CATALOG_SECTIONS; customer tabs Details · Catalog · Price list · Terms)
 - src/lib/domain/access.ts (old catalog addresses allowed; they redirect)
 - src/app/(staff)/app/administration/[section]/page.tsx (catalog section, old addresses → ?view=)
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx (Catalog tab with chips)
 - src/components/admin/NamedAdmin.tsx, CategoriesAdmin.tsx (owner prop)
 - src/lib/domain/master-order.ts (MasterLists owners, masterChoices), src/lib/requests/master-order.ts, src/components/work/MasterOrderForm.tsx
 - tests/unit/access.test.ts, tests/unit/master-order.test.ts
tests:
 - vitest 681 passed; tsc clean; eslint clean on changed files
---

## Prompt

admin ki ui bhi aesi kr do na , catalog k andar chips

(during the work) hn shipment me bhi dono hi hon ge , ofc jb add hue hen to jayen ge bhi

## Response snapshot

The Admin sidebar's Categories, Products, Styles and Fabrics items are now one Catalog page with chips: Catalog · Categories · Products · Fabrics · Width & Height. A customer's page has the same page as its Catalog tab, with the same chips, for that customer's own catalog. The old addresses open the matching chip.

Shipment's master order now offers the chosen client's own products and fabrics first, then the global ones, with "(Global)" after global product names. The server refuses another client's product.

## Outcome

- ✅ Impact: one catalog UI for global and customers; master order follows the same rule
- 🧪 Tests: pass
- 📁 Files: as listed
- 🔁 Next prompts: look at it in the browser; delete test data; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
