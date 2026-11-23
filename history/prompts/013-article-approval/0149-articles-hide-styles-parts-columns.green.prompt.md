---
id: 0149
title: Articles hide styles and parts columns
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","articles","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/CategoriesAdmin.tsx
tests:
 - tsc, eslint pass
---

## Prompt

articles me parts and style row na show ho

## Response snapshot

Articles list columns now: S.No, Category, Article, Status. Styles and Parts columns removed (parts still ticked in the article form; "no style yet" note still in the panel).

## Outcome

- Impact: shorter Articles list
- Next: owner checks
