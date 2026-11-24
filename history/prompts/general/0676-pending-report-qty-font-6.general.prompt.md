---
id: 0676
title: Pending report qty font 6
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "pdf", "font", "qty"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/pending-pdf.ts (QTY_COLS / QTY_PT 6; dept lines lineHeight matched)
tests:
 - pending-report.test.ts 7 passed; tsc, eslint pass; PDF checked in Edge
---

## Prompt

jitni bhi qty hen , in ka font 6 kr do

## Response snapshot

The Qty, Balance, Current Dept Qty and Shortfall Dept Qty numbers are now 6pt bold, and the other columns stay 5.5pt. The Shortfall Dept lines (5.5pt) get the 6pt line height (lineHeight = 6/5.5), so each qty stays beside its own dept. Checked in Edge with three entries (4/6/2): they line up. The report is still one page.

## Outcome

- ✅ Impact: qty numbers stand out
- 🧪 Tests: pass
- 📁 Files: pending-pdf.ts
- 🔁 Next prompts: band totals; deploy
- 🧠 Reflection: different font sizes in the two side-by-side stacks would drift, so the line heights are matched

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
