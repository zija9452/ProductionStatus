---
id: 0506
title: Child shortfall status and qty
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","child","merge","status"]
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

to mtlb shortfall ki again shortfall bne gi to pehli shortfall kbhi merge nhi hogi ., qk dusri shortfall hi pehli bn gyi he na , status ek hi aye ga ? is ko kes ekia he ? is ka stuaus or qty waghera

## Response snapshot

From reportShortfall/mergeArrivals/mergeTarget: each shortfall keeps its own code, status and qty. A child takes
pieces out of its parent. Some taken: parent stays open with the rest and keeps moving. All taken: parent closes as
"moved" (qty 0), child carries everything. Child merges into its parent if they meet at the same stage (parent qty
grows back), else into the order at the order's stage. Statuses: open, merged, moved, cancelled. Worked example given.
