---
id: 0126
title: Admin delete and save when changed
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","delete","form"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/app/(staff)/app/administration/actions.ts
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/NamedAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/components/admin/FabricsAdmin.tsx
tests:
 - npm test (274 passed); tsc, eslint pass; not tried in browser
---

## Prompt

delete and edit krne ka option bhi nhi he , edit nhi hona chahiye he , lekin delete ka to do , yadono hone chHIYE HE SB ME , ye categories , article, style, parts me ?
(mid-turn) jb tk hm ne nam change hi nhi kia he to save q hoga , tb us save ko unable rkho na

## Response snapshot

Edit already existed (click a row). Added Delete (with confirm) in Categories, Articles, Styles, Parts. Rules: Category/Part delete removes it from articles; Article delete refused while it has styles or price rows; Style delete removes its mockup picture, size chart and customers' own charts with files, refused if a mockup request was sent with it (hide instead). Save is disabled while editing until something changed (Categories, Articles, Styles, Parts, Fabrics).

## Outcome

- Impact: delete available; no pointless saves
- Next: owner tests in browser
