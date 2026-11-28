---
id: 1004
title: PDF approx sign garbled
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "shipment-plan", "pdf", "bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/shipment-plan-excel.ts
 - tests/unit/shipment-plan.test.ts
tests:
 - tests/unit/shipment-plan.test.ts (13 pass)
 - sample PDF rendered and checked
---

## Prompt

to order me thk se aye na , blur q ho rha he ek k uper ek

## Response snapshot

Rendered a sample plan PDF: the weight cell printed "'H10" for "≈ 5.10" because the PDF's built-in Helvetica has no "≈" glyph, so letters overlapped. Report weight now uses "~5.10" (PDF and Excel; the on-screen picker keeps ≈). Re-rendered: shows "~5.10" cleanly.

## Outcome

- ✅ Impact: Estimated weights print cleanly
- 🧪 Tests: 13 pass; PDF checked visually
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: avoid non-WinAnsi characters in pdfmake standard-font reports

## Evaluation notes (flywheel)

- Failure modes observed: unicode glyph missing in standard PDF font
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
