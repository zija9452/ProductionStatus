---
id: 0127
title: Delete button UI
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/AdminList.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/NamedAdmin.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , ui ko enhance kro na , delete button ki ui kharan he na , uper us save button se gap nhi , or ye button bhi bura lg rha he

## Response snapshot

Delete moved to its own row under the form: divider line above, "Remove it for good." on the left, quiet red trash-icon "Delete" text button on the right (soft red on hover). Panel parts (form, note, history) now spaced (gap-4).

## Outcome

- Impact: cleaner edit panel in Categories, Articles, Styles, Parts
- Next: owner checks in browser
