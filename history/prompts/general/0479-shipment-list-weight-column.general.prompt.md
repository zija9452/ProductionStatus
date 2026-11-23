---
id: 0479
title: Shipment list box weight column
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

view me box # k bd Box weight bhi aye ga na

## Response snapshot

Shipments list: "Box weight" column (e.g. 12.50 kg) right after Box #. The opened shipment already showed Box weight after Box #.

## Outcome

- ✅ Impact: weight visible in the list
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none
