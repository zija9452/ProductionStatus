---
id: 0514
title: Designing department data fix
stage: misc
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["departments","employees","data","shortfall"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (dev DB data only)
tests:
 - verified counts after commit
---

## Prompt

hn

## Response snapshot

In one transaction on dev DB: added built-in department designing (Designing); moved Hunain, Hifza, Hira, Ahmed,
Samra → designing/filing and Subhan, Muskan, Aqsa → designing/mockup; deleted the now-empty graphics-filing and
graphics-mockup departments. Verified: designing filing 5, mockup 3. Noted Printing…Shipment are built_in=false (can
be deleted, would break the flow); offered to mark Printing–Finishing built-in.
