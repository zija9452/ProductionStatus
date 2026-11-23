---
id: 0518
title: Incharge shortfall tab advice
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","filing-incharge","inbox","ui"]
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

ddesigner incharge k ib me shorfall ki bhi chip do na , ya aese hi thk he alg tab ? ya dono hone chhaiye he kia ui friendly or best ptractice he

## Response snapshot

Recommended one place, not both: a "Shortfall" tab with count on the Filing Incharge Inbox, like Printing/Transfer/
Cutting's queue (StageTabs: All · Shortfall), and drop the separate sidebar "Shortfalls" item. Reasons: same pattern
app-wide, one count to watch, no duplicate lists. Shortfalls stay their own table (not mixed into the order rows),
since their columns and actions (Assign, Approve) differ. Asked to build; nothing built.
