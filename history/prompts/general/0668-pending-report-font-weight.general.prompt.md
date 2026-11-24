---
id: 0668
title: Pending report font weight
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

font weight kiahe ?

## Response snapshot

The PDF uses only Helvetica's two weights, normal (about 400) and bold (about 700). There is no in-between weight because the built-in PDF fonts are used. Bold: the title, the totals/Generated line, the customer band and the column headings. Normal: all row content. In Excel the title, customer lines and headings are bold, and the cells are normal.

## Outcome

- ✅ Impact: user knows the weights
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe make some content bold
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
