---
id: 0528
title: Approved test print count
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","chips","counts"]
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

test print approved ho jaye to wo test print count me ata he ?

## Response snapshot

From queries.ts/WorkList: production queues' Test print tab counts only testPrint = 'printing' (approved not
counted). Office lists' Test print chip (Inbox, Incharge, All Orders) counts testPrint <> 'none', so approved ones
are counted and listed there. Recommended counting only test prints still in progress (needed, printing, ready,
customer); asked before changing.
