---
id: 0467
title: Qty sent hidden until order chosen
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
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

jb tk order select na ho , qty input na nazar aye

## Response snapshot

Qty sent shows only after an Order ref is chosen; Is partial? stays visible.

## Outcome

- ✅ Impact: no empty Qty box before an order
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
