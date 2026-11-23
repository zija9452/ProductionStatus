---
id: 0520
title: Incharge shortfall chip paged fix
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","filing-incharge","inbox","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint page.tsx (pass)
---

## Prompt

nazar nhi a rha he shortfall chip , incharge pr to
(mid-turn) mtlb kia is ka ?

## Response snapshot

Cause: the Incharge's Inbox (page "queue") loads 100 rows at a time from the server (paged), and the shortfalls were
only passed to the other kind of list (Admin's "inbox", all rows at once). ListFor now loads the shortfalls once and
passes them to both. Explained in plain words; asked to refresh.
