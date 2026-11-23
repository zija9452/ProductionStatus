---
id: 0464
title: Shipment client locked note
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
tests:
 - npx eslint (pass)
---

## Prompt

or jb shipment k liye us customer k order select kr liye hon to client change nhi kr skty hen ui pr

## Response snapshot

Already in: the Client dropdown is disabled once an order is added (server also refuses another customer's order). Added a note under it: "Locked: this shipment has the client's orders. Remove them to change the client."

## Outcome

- ✅ Impact: lock explained on screen
- 🧪 Tests: eslint clean
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
