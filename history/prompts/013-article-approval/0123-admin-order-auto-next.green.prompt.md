---
id: 0123
title: Admin order auto next
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","sort-order"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/FabricsAdmin.tsx
 - src/components/admin/NamedAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/components/admin/PriceAdmin.tsx
tests:
 - npx tsc --noEmit, eslint (pass)
---

## Prompt

order jo hen rhte rhen na +1 kr k , hr ek me dalna prta he '

## Response snapshot

New rows in Admin (Categories, Articles, Styles, Parts, Fabrics, Price list) get Order = highest so far + 1 (`nextOrder`); Styles count within the chosen article. Still editable.

## Outcome

- Impact: no typing Order for each new row
- Next: owner tests in Admin
