---
id: 0476
title: Shipment lines table, open to edit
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

C:\Users\Administrator\Pictures\Capture.PNG , order select hone pr neeche aesi ui aye m or ye is pr click kren to again yhi page a jaye aese C:\Users\Administrator\Pictures\23.PNG

## Response snapshot

The shipment's lines show as a table (Qty sent · Shipment ID · Order ref · Is partial? · ›). Clicking a row opens the same Shipment items sidebar with its values, titled by its qty, with Delete and Done (instead of Cancel and Save). Done replaces the line (another order chosen joins that order's line); Delete removes it. The open line's own qty counts as available while editing.

## Outcome

- ✅ Impact: lines like the old app, editable before Save
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner check
- 🧠 Reflection: none
