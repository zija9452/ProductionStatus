---
id: 0510
title: Split shortfall qty
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","qty","child"]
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

or agr ek s1 , or ek s2 me he peice s1 ka , to qty kia aye gi dono pr ?

## Response snapshot

From reportShortfall/mergeArrivals: S1 of 2 pcs, 1 moved to S2 → S1 Open qty 1, S2 Open qty 1, order Shortfall qty
2 (no double count). S2 meets S1 at a stage → S1 qty 2, S2 Merged. S1 already merged into the order → S2 merges into
the order at Packed.
