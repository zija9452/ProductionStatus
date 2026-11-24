---
id: 0673
title: Pending report first columns centred
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "pdf", "alignment"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/pending-pdf.ts (CENTER_COLS replaces QTY_COLS)
tests:
 - pending-report.test.ts 7 passed; tsc, eslint pass; PDF checked in Edge
---

## Prompt

start k 4 cols ki heading and rows center align kro

## Response snapshot

Order Date, Priority, Deadline and Order # are now centred, both the headings and the rows. They are in one CENTER_COLS set with the qty columns (Qty, Balance, Current Dept Qty, Shortfall Dept Qty), and that set drives both the headings and the cells. Checked in Edge; the new OR-16xx codes show.

## Outcome

- ✅ Impact: first columns centred
- 🧪 Tests: pass
- 📁 Files: pending-pdf.ts
- 🔁 Next prompts: band totals; deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
