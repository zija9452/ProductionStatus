---
id: 0544
title: Remove note from fix panel
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","designer","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SfTop.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Note (Optional) ye note remove krwa dia tha mene order me yr , kahn seuthaya he tm ne ye ?

## Response snapshot

My mistake: added a Note field to the shortfall Upload & submit panel on my own; the order's submit has none.
Removed it (sends an empty note).
