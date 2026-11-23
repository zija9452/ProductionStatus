---
id: 0503
title: Shortfall not in box handling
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

dekho , shipment tb bnti he jb box packed ho chuka ho , to ye to hmy p[tahi hoga k agr shortfallk gya he us box me to merge ho jaye gi req , lekin agr gya hi nhi he to wo packed me bhi nhi hoga na , to phr ?? is ko kese lrte hen ??

## Response snapshot

Explained the system already matches the physical box: Ready = pieces physically at Packed (total − shipped − open
shortfall); a shortfall still in another dept is not in the box and not shippable; it becomes Ready only when it
reaches Packed and merges. The order row stays in Packed only as a "pending" record (Balance 2). Suggested: Ready
column, and a "Waiting for shortfall" status on such rows (and grey in the Shipment picker). Asked to build; nothing built.
