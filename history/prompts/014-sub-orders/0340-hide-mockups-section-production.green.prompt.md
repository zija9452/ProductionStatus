---
id: 0340
title: Hide Mockups section for production
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["production","panel","order-sheet"]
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

Mockups · 1 ye section hta do ab printing and stitching and other se

## Response snapshot

Asked first (it also holds the order sheet with names/numbers/sizes); owner chose "Poora section hatao". The order's
"Mockups · N" section (OrderItems with picture and sheet) is not rendered for production stages (isStage role).
