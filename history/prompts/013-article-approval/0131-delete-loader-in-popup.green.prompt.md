---
id: 0131
title: Delete loader in popup
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","ui","sweetalert","loader"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/alerts.ts
 - src/components/admin/AdminList.tsx
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/NamedAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

jb delete ho rha ho , tb bhi loader nhi ata kia ?? k ye delete horha he ??

## Response snapshot

Delete now runs inside the SweetAlert confirm (showLoaderOnConfirm + preConfirm): spinner on "Yes, delete it!", pop-up can't be closed meanwhile, a refusal shows in the pop-up; on success the panel closes, "Deleted!" shows and the list shows its loader until reloaded (useListReload).

## Outcome

- Impact: visible progress during delete
- Next: owner tries in browser
