---
id: 0507
title: Moved shortfall detail
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","moved","merge"]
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

- S1 ka status Moved ho jata hai, qty 0, aur wo band ho jati hai.
- S2 saare pieces le kar chalti hai aur Packed par order mein merge hoti hai. is ka btao mjhe ,

## Response snapshot

Walked through the all-pieces-moved case step by step from reportShortfall/mergeArrivals/ShortfallList/WorkList: S1
becomes Moved, qty 0, pieces removed, closed; S2 gets the pieces, goes to the redo dept, travels the stages, merges
into the order at Packed (S1 not open). Order counts: Shortfall qty unchanged while S2 open. UI gaps: Shortfalls list
shows S1 just "Moved" (not "Moved to S2"; only history says it), and S1 with no pieces drops out of the order's
shortfall table. Offered "Moved to S2". Not built.
