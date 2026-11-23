---
id: 0475
title: Shipment items buttons under top bar
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "ui", "bugfix"]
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

C:\Users\Administrator\Pictures\Capture.PNG , is ka to save cancelbutton hide hoi rha he]

## Response snapshot

Cause: the Shipment items sidebar was drawn inside the Shipment panel (z-20 stacking context), so the top bar (z-30) covered its header with Cancel / Save. Now it is portalled to the body (z-80) and starts under the top bar (top-12), like the Create sidebars.

## Outcome

- ✅ Impact: Cancel / Save visible
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner check
- 🧠 Reflection: a fixed overlay inside a fixed z-indexed panel can't rise above the page bar; portal it
