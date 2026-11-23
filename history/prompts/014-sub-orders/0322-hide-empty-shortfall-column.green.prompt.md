---
id: 0322
title: Hide empty shortfall column
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-sheet","preview","shortfall"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderDetails.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Shortfall ye preview me q ata he ?

## Response snapshot

Staff preview always passed shortfall marks, so an empty "Shortfall" column showed. Now marks are passed only when at
least one row is in a shortfall.
