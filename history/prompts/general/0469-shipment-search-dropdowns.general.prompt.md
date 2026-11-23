---
id: 0469
title: Shipment search dropdowns with create
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "ui", "couriers"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
 - src/components/admin/CatalogForms.tsx
 - src/app/(staff)/app/shipment-actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

search wala logic lge in me order me , k create bhi kr sken, wo wala search dropdown ho

## Response snapshot

Client name, Courier company and Order ref now use the existing search dropdown (SelectOrCreate). Courier has "+ Create courier" (new addCourier action for Shipment/Admin; it joins Admin's Couriers). Client and Order ref are search-only: SelectOrCreate's create row is now optional (no createForm = no Create). Added inputClassName/note props; Esc in an open list no longer closes the Shipment items sidebar.

## Outcome

- ✅ Impact: searchable pickers, couriers addable from the form
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: see list
- 🔁 Next prompts: owner says if Client/Order ref also need Create
- 🧠 Reflection: creating a client or order here makes no sense (accounts, orders come from Packed)
