---
id: 0502
title: Ready zero UI explain
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["packing","shortfall","shipment","ui"]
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

bhej skty hen zero ? samjh nhi aya , ui kese hogi is ki , or kia error de ga ? qk balance qty me to show krrha hoga k 2 hen , to phr bhrjne nhi do ge to user kahe ga n a, to ui pr kese pta chlta he user ko

## Response snapshot

Explained current UI from Shipments.tsx/shippableByCustomer: no error; an order with 0 ready is simply not in the
Shipment form's order list (customer too, if nothing else ready). Packed list shows Balance 2 and Shortfall qty 2 in
red. Gap: user may not connect the two. Suggested a "Ready qty" column on Packed (Balance − Shortfall) and/or showing
the order greyed in the Shipment picker as "0 ready · 2 in shortfall". Asked owner to choose; nothing built.
