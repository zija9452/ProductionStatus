---
id: "0088"
title: "Remove sports from DB and UI"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["catalog", "migration", "admin"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0021_drop_sport.sql
  - src/lib/db/schema/catalog.ts
  - src/lib/domain/products.ts
  - src/lib/requests/products.ts
  - src/lib/admin/queries.ts
  - src/lib/admin/schemas.ts
  - src/app/(staff)/app/administration/actions.ts
  - src/app/(staff)/app/administration/[section]/page.tsx
  - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
  - src/lib/domain/nav.ts
  - src/components/admin/CategoriesAdmin.tsx
  - src/components/requests/MockupWizard.tsx
  - src/app/(portal)/portal/[tab]/page.tsx
  - scripts/seed-catalog.ts
  - package.json
  - PROGRESS.md
  - tests/unit/products.test.ts
  - tests/unit/admin-schemas.test.ts
  - tests/e2e/admin-catalog.spec.ts
  - deleted: SportsAdmin.tsx, seed-defaults.ts, default-products.ts, pattern-svg.ts, default-products.test.ts
tests:
  - npm test (244 passed)
  - tsc, eslint, next build passed
---

## Prompt

sports hta do db and frontend se , unnecessary he ye '

(mid-turn) Accounts, products, company specs and settings ye text bhi remove kro administrative page se

## Response snapshot

Dropped the sport table and category.sport_id (migration 0021, applied; product names now unique), removed the
Sports admin tab, sport field/column/filter in Products, sport grouping in the wizard and Sizing specs, the
productName helper and the dummy seed (seed:defaults, default-products, pattern-svg). Removed the Administration
subtitle on both admin pages. Unit tests, type-check, lint and build pass; e2e not run.

## Outcome

- Impact: products are one flat list.
- Tests: unit 244 passed; e2e pending (several specs used deleted dummy products).
- Next prompts: add the 15 products + pictures; update e2e fixtures.
- Reflection: drizzle-kit put DROP TABLE CASCADE before DROP CONSTRAINT; reordered by hand.

## Follow-up (same session, PHR 0088 addendum)

Prompt: "OK , me name me jersey rkhun , us k neck style hon ge round neck , v-neck and so on... , lekin ye order kia he ? ye qiantity kia hen ?? isi trha pattern me or specs me bhi ye order he ? ye klia he ?? or specs me pictures hi di jati he , default nhi rkha jata he , to hta do wo option , pictures hi upload kren ge" / "bne ga kia , wo hi picture customer ko show krwa den ge na"

Response: explained Order = list position; removed the size-table editor (SizeChartEditor.tsx deleted, companyChartTemplates removed) so a size chart is a picture/PDF only (file required); customers see that picture. Unit 244 pass, build ok.
