---
id: 0650
title: Pending report shortfall columns
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "shortfall", "dummy-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/pending-report.ts (shortfallCells)
 - src/lib/reports/pending-excel.ts (2 new columns, child rows removed)
 - src/lib/reports/pending-pdf.ts (2 new columns, one line per dept, widths)
 - src/lib/domain/order-flow.ts ("Filing Designer" without trailing "·" when no name)
 - tests/unit/pending-report.test.ts
 - tests/unit/nav.test.ts (Shipment Pictures admin item from 0648)
 - dev DB: 12 DUMMY orders DUMMY-101-1..DUMMY-112-1, 10 shortfalls, 5 confirmation entries, 2 whole confirmations
tests:
 - vitest 676 passed; tsc, eslint pass
 - PDF built from the real DB and checked in Edge
---

## Prompt

ok , in shipment pending reports remove row of shortfall and  shortfall dept qty , instead , add cols of this two , andd add dummy data for this report jis me confirmation ho , shortfall ho ,

## Response snapshot

The pending order list no longer has a row under each order for every shortfall or confirmation. Each order now has two last columns instead, "Shortfall dept" and "Shortfall dept qty". They show one line per department, and entries in the same department are added up. Confirmations show as "On confirmation · Admin/Filing Incharge/Filing Designer", and "—" means there are none. This is the same in the PDF and both Excel sheets. In the PDF the dept lines don't wrap, so each qty sits beside its own department. Qty and Current dept qty are unchanged: Qty is the whole pending amount and Current dept qty excludes the shortfall pieces, so nothing is counted twice. Fixed the "Filing Designer ·" label that had no name after it. The DB had no orders, so I seeded 12 DUMMY orders across 8 DUMMY customers in different departments, with shortfalls, confirmations and 2 whole-order confirmations. That is 645 pending pieces. Also fixed the nav test that broke when yesterday's Admin Shipment Pictures tab was added.

## Outcome

- ✅ Impact: shortfall and confirmation entries are now columns on each order's row
- 🧪 Tests: 676 pass
- 📁 Files: listed above
- 🔁 Next prompts: delete the DUMMY-1xx orders when testing is done; deploy
- 🧠 Reflection: python heredocs turned "\\n" into real newlines twice; use Edit for escapes

## Evaluation notes (flywheel)

- Failure modes observed: noWrap on a "\n" text joined the lines, so a stack is used instead
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
