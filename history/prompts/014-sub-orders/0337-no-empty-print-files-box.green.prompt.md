---
id: 0337
title: No empty print files box
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order","panel","print-files"]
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

No print files yet. incharge hunanin designer my tasks me ye q a rh ahe jb test print dia he to , ye to removekrwa diatha yhn se

## Response snapshot

FrontFiles showed a dashed "No print files yet." box on orders for viewers without chats (e.g. the Incharge as
designer in My tasks). Orders now show nothing until there are print files; the mockup empty message is unchanged.

## Follow-up prompt

machine us k neche sent to

## Follow-up response

Order Submit: Machine and "Send to" moved out of the button row into a small two-row grid above it (Machine first,
Send to under it), then the Submit button. src/components/work/ActionBox.tsx.
