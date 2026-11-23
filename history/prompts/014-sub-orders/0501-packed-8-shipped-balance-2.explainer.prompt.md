---
id: 0501
title: Packed 8 shipped balance 2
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

or agr 8 bhej diye to balance qty 2 rhe gi , coz of shortfall

## Response snapshot

Yes: 10 − 8 = Balance 2, Shortfall 2, Ready 0. Order stays at Packed (not done, 8 < 10) and is hidden from the
Shipment form (shippableByCustomer skips ready 0). When the shortfall merges: Ready 2, back in the form; shipping 2 → Dispatched.
