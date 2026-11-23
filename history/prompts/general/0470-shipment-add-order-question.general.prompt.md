---
id: 0470
title: Shipment add order question
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "question"]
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

or add order ka ?

## Response snapshot

Explained: Order ref has no Create on purpose; a new order can't be made at Shipment (it needs the customer's sheet and must go through production), only packed orders can ship. Adding an order to the shipment is "+ New". Asked which of two meanings the owner wants.

## Outcome

- ✅ Impact: clarification asked
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner picks
- 🧠 Reflection: ambiguous short request
