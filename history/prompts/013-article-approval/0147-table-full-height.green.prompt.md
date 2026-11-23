---
id: 0147
title: Table box full page height
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","table","layout"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/DataTable.tsx
tests:
 - tsc pass; not tried in browser
---

## Prompt

No styles yet. Add the articles first, then a style for each. , is ka bg 3 row ka hi height he , pura p[age ka q nhi he ?? jb kch na ho to tb bhi puray page ka height do

## Response snapshot

DataTable box now min-height max(360px, 100dvh-260px) so it fills the rest of the screen even when short/empty; scroll area and side panel max-height grow with the screen (at least 680px); the empty message is centered vertically in the box.

## Outcome

- Impact: list box always fills the page
- Next: owner checks; offset may need tuning per page
