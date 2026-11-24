---
id: 0682
title: Delete pending report test data
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["dummy-data", "cleanup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - dev DB: deleted shipments SH-10135, SH-10136 and the 12 DUMMY orders OR-1678-1..OR-1689-1 (items, 15 entries, 7 confirmations by cascade)
tests:
 - query after delete: 0 DUMMY orders, 0 entries, 0 confirmations, 0 shipments, 0 shipment items, 0 requests
---

## Prompt

ok , test data delete kr do

## Response snapshot

Deleted in one transaction, shipments first because shipment_item → request has no cascade. Removed the 2 dummy shipments SH-10135 and SH-10136, which had no pictures so there was nothing to delete on Cloudinary. Then removed the 12 dummy orders OR-1678-1 … OR-1689-1; their items, shortfall/confirmation entries and confirmations went with them by cascade. Checked: the DB has 0 orders, entries, confirmations and shipments. The DUMMY customers were kept because they existed before this session. The counters stay moved on: the next order is OR-1690 and the next shipment SH-10137.

## Outcome

- ✅ Impact: the DB is clean again
- 🧪 Tests: count query
- 📁 Files: DB only
- 🔁 Next prompts: band totals choice; commit and deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
