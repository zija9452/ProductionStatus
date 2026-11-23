---
id: 0525
title: All chip counts shortfalls
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","chips","shortfall"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/work/WorkList.tsx (pass)
---

## Prompt

hn shortfall bhi all me count ho na

## Response snapshot

WorkList "All" chip count = requests + shortfalls (when the list has shortfalls, i.e. Filing Incharge Inbox), as on
the stage queues. Other lists unchanged; the empty-list message still uses the request count.
