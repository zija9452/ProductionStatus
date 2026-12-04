---
id: 1372
title: Remove shipment list chevron
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG shipment k is page se ye icon hta do > ye or kahi nhi he , dono se admin and acc dono se

## Response snapshot

Removed the bold › arrow from the "Related shipment items (n)" cell in the Shipment list (Shipments.tsx). The same list is used for both Admin and Shipment/accounts users, so it is gone for both. Other pages untouched. Typecheck clean.

## Outcome

- ✅ Impact: chevron gone from the Shipment list for Admin and accounts
- 🧪 Tests: tsc clean
- 📁 Files: src/components/work/Shipments.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: one shared column, one edit
