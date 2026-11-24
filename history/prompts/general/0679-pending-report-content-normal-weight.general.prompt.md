---
id: 0679
title: Pending report content normal weight
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "pdf", "font"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/pending-pdf.ts (row content bold removed)
tests:
 - pending-report.test.ts 7 passed; tsc, eslint pass; PDF checked in Edge
---

## Prompt

bold se remove kr do , normal hi kr do bs ye weight

## Response snapshot

The pending report PDF's row content is back to normal weight. The sizes are unchanged: 5.5pt, and 6pt for the qty columns. The title, totals line, customer bands and column headings stay bold as before.

## Outcome

- ✅ Impact: lighter rows
- 🧪 Tests: pass
- 📁 Files: pending-pdf.ts
- 🔁 Next prompts: band totals; deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
