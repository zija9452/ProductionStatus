---
id: 0656
title: Pending report qty headings center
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
 - src/lib/reports/pending-pdf.ts (qty headings centred)
tests:
 - pending-report.test.ts 7 passed; tsc, eslint pass; PDF checked in Edge
---

## Prompt

just qty jo he , wo left heading ad content center me he , is ki sirf heading center kr do

## Response snapshot

In the PDF the qty columns' headings (Qty, Current Dept Qty, Shortfall Dept Qty) are now centred like their numbers. Only the headings changed; the other headings stay on the left.

## Outcome

- ✅ Impact: qty headings line up with their numbers
- 🧪 Tests: pass
- 📁 Files: pending-pdf.ts
- 🔁 Next prompts: deploy; delete dummy data later
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
