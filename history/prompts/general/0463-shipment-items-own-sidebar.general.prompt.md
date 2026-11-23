---
id: 0463
title: Shipment items in own sidebar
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

new pr ek or hi sidebar aye na

## Response snapshot

"+ New" opens a second sidebar ("Shipment items") over the Shipment form, which is dimmed behind (as s3): ✕, Cancel, Save on top; Shipment ID chip, Order ref, Is partial? N/Y, Qty. Esc or a click on the dim area closes only this sidebar.

## Outcome

- ✅ Impact: matches the s3 flow
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: Esc listener in capture phase so the form under it stays open
