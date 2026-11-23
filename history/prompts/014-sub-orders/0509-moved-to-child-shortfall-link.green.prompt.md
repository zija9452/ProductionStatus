---
id: 0509
title: Moved to child shortfall link
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","moved","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shortfalls.ts
 - src/components/work/ShortfallList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - movedTo SQL on dev DB inside a rolled-back transaction (pass)
---

## Prompt

ok lga do , lekin with all best practice , qk kl best practice use kr k hm ne history ko alg kia tha na

## Response snapshot

SfRow.movedTo comes from the parent_id relation (newest child of a moved shortfall), not from history text. Shortfalls
list "Now at" and the panel show "Moved to OR-1001-1-S2"; the code is a button that opens S2 when the list has it
(Admin's filter switches to All); plain text otherwise. Checked the query with a moved parent and two children in a
rolled-back transaction: picks the newest child.
