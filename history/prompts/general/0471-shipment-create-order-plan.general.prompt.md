---
id: 0471
title: Shipment create order plan
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "order", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

maslan k ek order create kr skty hen na admin , to whi se k db fields dekho , or wo sb input rkh do , simple

(mid-turn) end tk schema , yani k pd ka bhi

## Response snapshot

Read the order DB fields (request, request_item, order sheet) and Admin's create-order flow. Stopped before building: an order made at Shipment skips production, so asked to confirm a short plan (fields list incl. production fields, lands at Packed, OR-n-1 code, customer sees it, history row) and where it lands.

## Outcome

- ✅ Impact: plan for confirmation
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner confirms fields / landing stage
- 🧠 Reflection: "pd ka bhi" read as production fields too; confirm before a big change
