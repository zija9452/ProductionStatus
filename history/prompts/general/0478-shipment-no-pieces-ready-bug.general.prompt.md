---
id: 0478
title: Shipment "no pieces ready" bug
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "bugfix", "sql"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shipments.ts
 - src/lib/requests/workflow.ts
tests:
 - npx tsc --noEmit (pass)
 - DB check: OR-1001-1 / OR-1002-1 total 19, shipped 0, shortfalls merged
---

## Prompt

OR-1001-1 has no pieces ready now. kia mtlb ? to phr packed me q show ho rhe hen us k?? jo packed me hn is customer k order whi show hon ge na

## Response snapshot

Bug: in the save's re-count (select from request with no join) Drizzle wrote `${request.id}` as a bare "id", which inside the sub-queries meant the sub-table's own id, so total = 0 → "no pieces ready". The list worked because its query had a join (qualified names). Sub-queries now use "request"."id"; same fix in previousOrder's shipped check. Data was fine (19 pieces, shortfalls merged). Confirmed: only that client's Packed orders show.

## Outcome

- ✅ Impact: Save works for ready orders
- 🧪 Tests: tsc clean; DB totals checked
- 📁 Files: see list
- 🔁 Next prompts: owner saves again
- 🧠 Reflection: never put a Drizzle column inside a raw correlated sub-query; Drizzle drops the table name without a join
