---
id: 0662
title: Pending report font sizes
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
 - none (question only)
tests:
 - none
---

## Prompt

font kitna he abhi ?

## Response snapshot

Listed the PDF font sizes from pdf-kit.ts and pending-pdf.ts:
- title 12pt bold
- totals and Generated line 8.5pt bold
- customer band 9pt bold
- column headings 6.5pt bold (HEAD_PT)
- row content 5.5pt (BODY_PT)
- page number 7pt

The font is Helvetica. The Shipment report uses the same heading and content sizes. In Excel, the title is 14, customer lines are 12, and the cells use Excel's default (Calibri 11).

## Outcome

- ✅ Impact: user knows the current sizes
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe a bigger content font
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
