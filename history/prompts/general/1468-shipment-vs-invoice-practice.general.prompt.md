---
id: 1468
title: Shipment vs invoice practice
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","shipments","research","order-to-cash"]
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

abhi app me shipment alg bnti he or inv alg , kia ye best practice he ? aesa hi hota he real world me ? or nhi to q ?

## Response snapshot

Researched (Microsoft Dynamics/Business Central, IBM, Oracle, NetSuite order-to-cash; DHL/trade.gov/SeaRates export documents). Separate documents is standard: shipment/packing list = what went (qty, boxes, weight, no prices); invoice = money. But they are linked: most ERPs invoice after shipping and bill what was shipped (Business Central can't invoice unshipped goods; can combine shipments; IBM also allows order invoicing). The app invoices from the order's ordered quantities, so it can bill before shipping and bill ordered qty when less was shipped. Per-size shipped quantities aren't recorded yet (known limitation). Options: keep order billing; or allow invoicing only shipped orders / show shipped status; or full bill-on-shipment later after per-size shipping. Also noted export commercial invoice per shipment for customs is a different document. Asked which.

## Outcome

- Impact: explanation; awaiting choice.
