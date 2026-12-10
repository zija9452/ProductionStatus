---
id: 1488
title: Order part numbers advice
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["orders","numbering","explainer"]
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

acha abhi ye hota he k 2 mockup ka sath order dia ho to customer ne to 00002-1, 000002-2 aese ata he , hm order nmb rkh ske hen diff hi ?? ya aese thk he ?

## Response snapshot

Recommended keeping OR-00002-1 / -2: one number for what the customer ordered together (their reference, one price summary, invoice, shipment), a part per article for production (each goes through stages on its own). This is how sales orders work (one order, numbered lines). Separate numbers would split one order into unrelated ones: harder for the customer to recognise, harder to bill/ship together, kits across "orders". Explained parts are per article, not per mockup.

## Outcome

- Impact: explanation only; no change.
