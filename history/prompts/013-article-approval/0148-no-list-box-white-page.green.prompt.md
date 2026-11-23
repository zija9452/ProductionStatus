---
id: 0148
title: No list box, white page
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","layout"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/DataTable.tsx
 - src/components/ui/Loaders.tsx
 - src/app/(staff)/app/layout.tsx
 - src/components/ui/AppShell.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

is view ko alg se white and grey box na do , ye box hta do ,
(asked which box) → "List ka box"
(mid-turn) european sports me dekh lo kese hota he
(mid-turn) ab bg ko bright kro , ye bht zyada gray me he

## Response snapshot

Followed EuropeanSports (white main, table with border-0, light grey thead): DataTable lost its border/rounding/white box; sticky header uses the light page-grey; skeleton has no box; staff AppShell now `surface` (white page background). Side panel keeps its left border.

## Outcome

- Impact: bright white staff pages, lists without a box
- Next: owner checks in browser
