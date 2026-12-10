---
id: 1446
title: Order picker UI research
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","ux","research","appsheet"]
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

Orders to invoice
1 ticked
▼
Order    Date    Pcs    Amount    Clear all
OR-00001    Dec 9, 2026    32    $442.00    ✕

 app sheet me isi trha ki ui hoti he kia ? or best ui search krna is k liye

## Response snapshot

Searched: AppSheet's multi-select (EnumList of Ref) is a dropdown with a search field on top and ticks; the picked values show as a comma list in the field, with no table under it. QuickBooks Online: after choosing the customer, a side panel lists that customer's unbilled items and you press Add on each. Our UI = AppSheet's ticking search list + a selected-orders table (closer to QuickBooks). Recommended keeping it; offered the QuickBooks "list with Add" variant as the alternative.

## Outcome

- Impact: explanation only; no code change.
- Next prompts: user picks keep vs QuickBooks-style list.
