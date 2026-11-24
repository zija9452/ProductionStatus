---
id: 0677
title: Pending report Balance dash
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "balance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/pending-excel.ts (Balance cell "—" for 0)
tests:
 - pending-report.test.ts 7 passed; tsc, eslint pass; cells checked against the DB
---

## Prompt

balance me zero ki jga - aye

## Response snapshot

When Balance is 0 (nothing shipped yet), the cell now shows "—", the same dash the report already uses for empty cells such as Shortfall Dept. This applies in the PDF and both Excel sheets. Checked against the DB: Qty 65, Balance "—". The number itself is still 0 in the data, so the tests are unchanged.

## Outcome

- ✅ Impact: cleaner Balance column
- 🧪 Tests: pass
- 📁 Files: pending-excel.ts
- 🔁 Next prompts: band totals; deploy
- 🧠 Reflection: used the report's "—" rather than "-" for consistency

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
