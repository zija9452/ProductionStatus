---
id: 0614
title: Pending report fixes and dummy orders
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "pending", "debug", "dummy-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/route-error.ts (new: report errors logged with stack, text in dev)
 - src/app/api/reports/pending/route.ts, src/app/api/reports/shipments/route.ts (try/catch)
 - src/lib/reports/pending-excel.ts (child rows: Qty empty)
 - dev DB: 220 DUMMY pending orders, 107 shortfalls, 34 -C entries, 3 whole confirmations
tests:
 - pending-report.test.ts 6 passed; route run against real DB outside Next: 200, 164KB PDF
---

## Prompt

order dalna zara . 200+ diff depart me , shortfall or confirmatio bhi unhi ki
lekin wait , koi orders hi nhia  rhe hen report me , ye all order hon ge na , jitne bhi hen , date wise to nhi hon ge date range k , to mene jo pehle orders bnaye hen wo nhi a rhe hen is me , q?
koi sa bhi nhia  rha he pdf view me to , q ?
excel me excel nhi .txt download ho rho he
a gyi he , or excel me excel ki file ati he na ?? or ye qty me me kia qty he , lets suppose ek order me qty thi 20 jis me se 10 shipped ho gyi hen or 2 confirmation or 2 shortfall pr hen to kitni qty ayen gi ??
phr shortfall and confirmation me na ayen qty , phr to doublke count ho jayen gi

## Response snapshot

Seeded 220 DUMMY pending orders across all departments with shortfalls/confirmations. Report empty in browser: Next log showed "TypeError: Cannot convert undefined or null to object" on /api/reports/pending (the .txt was the 500 text); the same route ran fine outside Next. Added reportError wrapper; after recompile the report came through (no new errors). Explained Qty = not yet shipped (20−10=10), dept qty 6, children 2+2 inside it; then emptied the Qty cell on child rows so the column sums without double count.
