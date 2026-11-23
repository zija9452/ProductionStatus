---
id: 0533
title: Which stages report shortfalls
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","chips"]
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

or shortfall ki shortfall kin stages pr bn skti he ? or shortfall kin stages p bn skti he ?

## Response snapshot

Per reportsShortfalls (lib/domain/production.ts): order and shortfall-of-shortfall both only at Cutting, Received, Stitching, Finishing, by that stage's user while it is at their stage. Not Printing, Transfer, Packing, Shipment, Designing, Admin. Noted the code comment says 'Cutting to Packed' but Packing is excluded.
