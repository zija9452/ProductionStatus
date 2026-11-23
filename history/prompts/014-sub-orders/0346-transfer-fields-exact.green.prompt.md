---
id: 0346
title: Transfer fields exact list
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["transfer","panel","fields"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

(Order # / Print Date / Order Type / Customers / Order Name / Priority / Deadline / Quantity / Fabrics / Categories /
Products / Style & Cut) transfer pr bs ye hona chahiye he , yhi he ? is k ilawa koi difference ??
same kr do

## Response snapshot

Listed the differences, then: Transfer's order panel renders TransferFields only — Order #, Print date, Order type
(New Order / Add-on, "· Test print" while sampling), Customer, Order name, Priority, Deadline, Quantity, Fabric,
Categories, Products, Style & Cut. Other roles keep the full list.
