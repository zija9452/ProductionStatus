---
id: 0534
title: Shortfall from Printing to Finishing
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","stages"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/production.ts
 - src/components/work/StageTop.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - npx vitest run (599 passed)
---

## Prompt

mtlb designing me koi shortfall bn hi nhi skti na , or printing me to option do , qk designing ki hlti ye gi to kahn kese tckle krwayen ge wo log

(mid-turn) printing me do , transfer me bhi do , cutting , receiving , stitching me , finishing me bhi do , in sb me he ???

## Response snapshot

reportsShortfalls now allows Printing through Finishing (only Packing and Shipment excluded), for orders and for
shortfalls-of-shortfalls. Printing can name Designing or Printing as the mistake; Transfer up to Transfer. Designing
still does not report (it fixes).
