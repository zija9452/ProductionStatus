---
id: 0480
title: Shipment list total qty and related orders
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

C:\Users\Administrator\Pictures\Capture.PNG , box weight k agy ye hon , total qty mtlb ek order me 10 or dusre me bh 10 to 20 ho gyi total qty , or related shipment se mtlb k order kitne hen jese k 2 gye hen ek me 10 or sure me 10

## Response snapshot

After Box weight: "Total qty" (all orders' pieces in the box added up) and "Related orders" ("2 orders" with "OR-… (10), OR-… (10)" under it). Shipment picture / box image columns left out until the picture step is built.

## Outcome

- ✅ Impact: list columns like the old app
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: picture step later
- 🧠 Reflection: none
