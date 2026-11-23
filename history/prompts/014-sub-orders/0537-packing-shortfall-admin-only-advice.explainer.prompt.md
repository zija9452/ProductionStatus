---
id: 0537
title: Packing shortfall admin only advice
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","packing","admin"]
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

nhi , packing depart ka bd admin ko de do, un k depart ko access na do , ya na rkhun ye option ?? kia khaya he ?

## Response snapshot

Recommended keeping it, Admin only: Packing dept gets no button; Admin's Create shortfall also lists orders at
Packing, only pieces not yet shipped can be picked. Pieces already shipped go through the existing "redo" order
(compensation), not a shortfall. Awaiting yes.
