---
id: 0141
title: Articles category filter
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","articles","filter","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/AdminList.tsx
 - src/components/admin/CategoriesAdmin.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

article me category wise bhi search krwa sen , k is category ka ye article search krwa sken , is ki best ui bna do professional

## Response snapshot

Articles tab: "Category" dropdown beside Search (All categories, each category with article count, hidden ones marked, "No category" when needed), same style as the Styles tab's Article filter; works with the search box together. "+ Article" while a category is chosen pre-selects that category. AdminList panel gets the current filter.

## Outcome

- Impact: find articles by category + name
- Next: owner checks
