---
id: 0658
title: Pending report Balance column
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "balance", "qty"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/pending-report.ts (total, balance on PendingRow)
 - src/lib/reports/pending-excel.ts (Balance header and cell after Qty; Qty is now the total)
 - src/lib/reports/pending-pdf.ts (column indexes, Balance width 30)
 - tests/unit/pending-report.test.ts
tests:
 - pending-report.test.ts 7 passed; tsc, eslint pass; PDF checked in Edge
---

## Prompt

in pending report mjhe ek or col add krna he qty k bd , balance ka , lts suppose ek order me 10 pcs the 4 shipped ho gye to total qty me 10 hi aye ga , then balance me 6 aye ga , mtlb k ye company me hen , or agr kch bhi shipped nhi hua to balnace zero rhe , sirf total qty aye gi , qk wo to phr same same hi hen

## Response snapshot

Qty now shows the order part's whole quantity (10). A new Balance column after it shows total less shipped (6) once something has shipped, and 0 while nothing has shipped. Current Dept Qty is unchanged (pieces in the company less the shortfall pieces). The customer band Qty and "All pending quantity" still count the pieces in the company, so they no longer equal the sum of the Qty column once something has shipped; I asked the user about this. Fully shipped parts are still left out. The dummy orders have no shipments, so Balance shows 0 for all of them.

## Outcome

- ✅ Impact: whole quantity and balance shown separately
- 🧪 Tests: owner's 10/4 example → total 10, balance 6
- 📁 Files: listed above
- 🔁 Next prompts: decide what the band and top totals should count; maybe a dummy shipment to see Balance
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
