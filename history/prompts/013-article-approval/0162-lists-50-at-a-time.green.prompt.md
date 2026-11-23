---
id: 0162
title: Lists 50 at a time with spinner
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["lists","performance","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/ScrollMore.tsx
 - src/lib/requests/queries.ts
tests:
 - npm test (274 passed); tsc, eslint pass
---

## Prompt

limit kitni he fetch ki , ek wakt me server se , list ki ,
50 50 kro hr list ko , or niche jb loader aye to or fetch ho jayen . ya me pagination rkhun ?

## Response snapshot

Explained: work lists fetched 100 per page from the server; Admin lists fetched all and drew 100 at a time. Recommended infinite scroll over pagination. Now both 50 (LIST_PAGE, SCROLL_PAGE); the end of a list shows the yellow spinner "Loading more · n of total" while the next 50 load.

## Outcome

- Impact: lighter pages, visible loading at list end
- Next: owner checks
