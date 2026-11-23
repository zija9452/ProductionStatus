---
id: 0465
title: Shipment qty sent field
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

qty sent aye disable by default no partial; , jesa pic me tha , yes lkrne pr editable hoga wo

## Response snapshot

Field named "Qty sent". Default Is partial? = N: Qty sent shows the ready qty, disabled. Y: same number filled in and editable (error over ready qty). Choosing another order goes back to N.

## Outcome

- ✅ Impact: Qty sent as the owner described
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
