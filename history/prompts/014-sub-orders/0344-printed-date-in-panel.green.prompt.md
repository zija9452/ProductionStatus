---
id: 0344
title: Printed date in panel
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["transfer","printing","panel","date"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

or printing ki date aye is me . k jb printing wle transfer ko den wo date aye

## Response snapshot

Order panel: "Printed" row (after Deadline) with the date and time of the latest "Printing completed" history row
(Printing → Transfer); shown once printed, for every staff role.

## Follow-up prompt

or side bar k sath page pr bhi voew k sb se pehle printing ki date aye, or time bhi

## Follow-up response

listColumns.printedAt (latest "Printing completed" time, subquery). Production lists (ordersOnly) with any printed
row get a first column "Printed" (date and time). Shared dateTime() formatter for the panel row and the column.
Files: src/lib/requests/queries.ts, src/components/work/WorkList.tsx.
