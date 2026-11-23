---
id: 0504
title: Packed Ready Shortfall Balance columns
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["packing","shortfall","balance-qty","columns"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/components/work/ProductionPipeline.tsx
 - src/lib/requests/queries.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - SQL of new sfOpenQty run on dev DB (pass)
---

## Prompt

shortfall 2 , ready qty 2( jo packed me hen) total balance qty , Shortfall + ready qty ? ye kesa rhe ga , ya heading k nam or enhance kr do

## Response snapshot

Packed list (packing page and Production's Packed tile): Ready qty (total − shipped − open shortfall), Shortfall qty,
Balance qty (= Ready + Shortfall). Fixed sfOpenQty in listRequests to skip a child shortfall whose parent is open
(same rule as Shipment), so a piece is not counted twice and the sum always matches.
