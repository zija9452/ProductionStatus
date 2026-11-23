---
id: 0499
title: Packed balance qty shortfall merge
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["packing","shortfall","shipment","balance-qty"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

or hr req shortfall ki packed last he , is me ja kr merge ho jaye , agr se shipped bhi ho gyi he to merge ho jaye , or balanced qty a ajye , ye kese hoga ?? acha ek order he 10 qty ka , is me se 2 shortfall pr hen , or 8 packed me , jis me se 4 ja chuki he , to balanced qty me kia aye ga ?? or kese ? or agr 2 shortfall merge ho jayen tb ?? ye kr k btao k is ka result kia aya he

## Response snapshot

From code (shortfalls.ts mergeArrivals, shipments.ts createShipment, queries.ts shipped/sfOpenQty): a partly shipped
order stays at Packed; a shortfall reaching Packed merges into it. Balance qty = total − shipped. Example 10 qty,
2 shortfall, 4 shipped: Balance 6, Shortfall 2, ready to ship 4. After merge: Balance 6, Shortfall 0, ready 6.
Shipping those 6 makes the order Dispatched (done). No code change.
