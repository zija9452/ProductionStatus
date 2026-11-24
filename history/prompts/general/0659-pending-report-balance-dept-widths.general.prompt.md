---
id: 0659
title: Pending report Balance and dept widths
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pending", "pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/pending-pdf.ts (Qty and Balance 28 each; Current Dept 58 → 48)
tests:
 - pending-report.test.ts 7 passed; tsc pass; PDF checked in Edge
---

## Prompt

balance ki width qty jitni kro , or current dept ki width kam kro , or order name ki zyada

## Response snapshot

Qty and Balance are now the same width, 28 each. At 24 the "Balance" heading broke into "Balanc / e", so Qty went from 24 to 28 and Balance from 30 to 28. Current Dept went from 58 to 48, so long labels like "Conf. · Filing Incharge" now wrap onto 2 lines. Order name ("*") took the room saved.

## Outcome

- ✅ Impact: matching qty columns and a wider Order name
- 🧪 Tests: pass
- 📁 Files: pending-pdf.ts
- 🔁 Next prompts: what the band and top totals should count; deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: a heading wrapped mid-word at 24, so 28 is used
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
