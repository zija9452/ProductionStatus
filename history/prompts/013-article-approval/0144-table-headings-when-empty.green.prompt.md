---
id: 0144
title: Table headings when empty
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","ui","table"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/DataTable.tsx
 - src/components/admin/AdminList.tsx
tests:
 - tsc, eslint pass
---

## Prompt

simply no article , no category , is trah likha  arha he , uper ki heading nhi a rhi , heading to ficx ho na ,

## Response snapshot

Admin lists always draw the table: headings stay and the empty message ("No articles." etc.) shows inside it under the headings; when search/filter hides everything it says "No match. Change the search." DataTable got an `empty` prop.

## Outcome

- Impact: fixed headings on empty lists
- Next: owner checks
