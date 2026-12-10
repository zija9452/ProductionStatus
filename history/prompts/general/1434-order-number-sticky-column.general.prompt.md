---
id: 1434
title: Order number sticky column
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["ui", "orders", "table"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - tsc, eslint
---

## Prompt

order nmb inbox me and all order me aese fix kro jese shipment id me he

## Response

The Order # column (COLUMNS "code", reused by All Orders and Inbox) is now `sticky: true`, like Shipment ID: it stays on the left while the table scrolls sideways.

## Outcome

- ✅ Impact: order number always visible while scrolling sideways
- 🧪 Tests: tsc, eslint
- 📁 Files: WorkList.tsx; not committed
- 🔁 Next prompts: none
- 🧠 Reflection: none
