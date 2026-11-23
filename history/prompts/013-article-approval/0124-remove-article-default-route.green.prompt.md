---
id: 0124
title: Remove article default route
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","articles","routing"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/CategoriesAdmin.tsx
 - src/lib/admin/schemas.ts
 - src/app/(staff)/app/work-actions.ts
 - tests/unit/admin-schemas.test.ts
tests:
 - tests/unit/admin-schemas.test.ts (13 passed); tsc, eslint pass
---

## Prompt

articles k wakt decide nhi hota k wo printing or stitchin pr jayen ge , ye designer incharge decide krta he , yhn ye unnecessary he , remove kr do ise

## Response snapshot

Removed "Default route" from the Article form, list column and save schema. Order route pre-fill no longer reads the article: each line starts at Printing (or what was chosen) and the Incharge picks. DB column category.default_route left unused (no migration).

## Outcome

- Impact: Article form simpler; route only chosen by Incharge on the order
- Next: owner tests
