---
id: 0466
title: Qty sent above partial, grey when disabled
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

is partial yes no button neeche hon ge or qty uper, or no pr disable k sath greay bhi ho jaye qty , ta k pta chle k dsiable hua he

## Response snapshot

Qty sent moved above Is partial? (N/Y under it). On N the Qty sent box is grey (sunken background, muted text, not-allowed cursor); on Y it turns white and editable.

## Outcome

- ✅ Impact: clear disabled state, owner's order of fields
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
