---
id: 0241
title: Wipe test requests and reset numbers
stage: misc
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data","cleanup","numbering"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none (database only)
tests:
  - none
---

## Prompt

acha data mockup ka order ka test print ka delete kr do , wo sb test data he , again bnaun gi me test data .

ok

numbering to start se hgi na , qk wo prev to delete hogye hen

## Response snapshot

Listed 5 requests (MR-1001, OR-1001-1..4) with child rows and 43 files; on "ok" deleted 43 Cloudinary files and all requests (cascade: items, designs, files, history, messages, sheets, shortfall). Reset mockup_code_seq and order_code_seq to 1001. Customers, staff, catalog kept.

## Outcome

- Impact: next mockup MR-1001, next order OR-1001.
