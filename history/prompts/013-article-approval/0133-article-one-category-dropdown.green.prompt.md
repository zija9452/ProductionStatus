---
id: 0133
title: Article one category dropdown
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","articles","category","migration"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0036_article_one_category.sql
 - drizzle/meta/0036_snapshot.json
 - drizzle/meta/_journal.json
 - src/lib/admin/schemas.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/lib/requests/products.ts
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/NamedAdmin.tsx
 - tests/unit/admin-schemas.test.ts
tests:
 - tests/unit/admin-schemas.test.ts (13 passed); tsc, eslint pass
---

## Prompt

article me pehle wo categor select kre dropdown se , or ek wakt me ek hi kr skta he na ,

## Response snapshot

One category per article: article.category_ids → article.category_id (FK to category, on delete set null; migration 0036, no articles existed). Article form: Category dropdown first (required), then Name. List column "Category". Deleting a category is refused while it has articles. Wizard shows each article under its one category.

## Outcome

- Impact: simpler model; article names stay unique across categories (e.g. "Basketball Arm Sleeves")
- Next: owner adds articles
