---
id: 0521
title: Admin Inbox paged
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["inbox","paging","performance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/app/(staff)/app/work-actions.ts
tests:
 - npx vitest run (599 passed)
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

admin ko bhi 100 -100 kr k jayen na , ek sath q ja rhi hen , av me zyada data load hone me time lge ga phr

## Response snapshot

Admin's Inbox now uses the same server paging as every list (listRequestPage, 100 at a time); moreRequests no
longer refuses the inbox filter. Search (code, customer, order name, designer — same fields as before) and chips go
to the server. Columns unchanged (allOrders for inbox). Dev inbox has 3 rows today.
