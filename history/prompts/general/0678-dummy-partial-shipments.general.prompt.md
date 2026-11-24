---
id: 0678
title: Dummy partial shipments for Balance
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["dummy-data", "shipments", "pending", "balance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - dev DB: shipments SH-10135 (DUMMY Eagles United: OR-1689-1 ×20, OR-1687-1 ×30) and SH-10136 (DUMMY Dustin Sports: OR-1682-1 ×15, OR-1678-1 ×10), partial, 23/11/2026, tracking DUMMY88…
tests:
 - pending report from the DB: Balance 45/60/15/50, others "—"; PDF checked in Edge
---

## Prompt

or kois hipped kro partial , ta k entry aye idhr

## Response snapshot

Added 2 dummy shipments with codes taken from shipment_code_seq, each with partial items: SH-10135 for Eagles (OR-1689-1 20 of 65, OR-1687-1 30 of 90) and SH-10136 for Dustin (OR-1682-1 15 of 30, OR-1678-1 10 of 60). The pending report now shows Balance 45, 60, 15 and 50 on those orders, and "—" on the rest. Current Dept Qty is lower to match, e.g. OR-1682-1 Packed 12 = 15 left − 3 shortfall. The bands and the top total now count the pieces in the company (Eagles 265, Dustin 305, all 570), while the Qty column adds up to the whole quantities. That is the open question about what the totals should count. These shipments also show in the Shipment report and in Shipment Pictures' To photograph list, because they have no pictures yet.

## Outcome

- ✅ Impact: Balance shows real numbers to check
- 🧪 Tests: report values and PDF checked
- 📁 Files: DB only
- 🔁 Next prompts: band totals choice; delete the dummy data (DUMMY titles, DUMMY88 tracking) later
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
