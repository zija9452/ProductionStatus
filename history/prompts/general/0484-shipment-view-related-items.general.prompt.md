---
id: 0484
title: Shipment view related items drill-down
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
 - src/app/(staff)/app/shipment-actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , relatedshipment items ki ui aese ho , is pr click kren to ye ui opne ho C:\Users\Administrator\Pictures\333.PNG , and is k shipment d me click krun to isi ki shiipment open ho jaye , or agr ref order pr click krun to order ki deatisl show ho jayen

## Response snapshot

Opened shipment: "Related shipment items (n)" table (Qty sent · Shipment ID · Order ref (Qty) · Is partial? · ›). A row opens the item in the same panel: Shipment ID ⊙ (back to the shipment), Order ref ⊙ (order details), Qty sent, Is partial?, with a SH › qty › order trail on top. Order details come from a new shipmentOrder action (Shipment/Admin): client, status, priority, total, shipped, each article's product/fabric/colors/sizes, notes, and every shipment it went in.

## Outcome

- ✅ Impact: drill-down like the old app
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: see list
- 🔁 Next prompts: owner check
- 🧠 Reflection: a trail inside the panel instead of the old app's tabs
