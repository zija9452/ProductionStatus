---
id: 0767
title: Printing paper layout explained
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "layout", "metres"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

fabric kg me hi ata he or paper meter me , ab mjhe btao printing ka dekh kr layout ?

## Response snapshot

Fabric stays in kg (as built). For paper in metres, explained how the layout would work. Panels go across the paper width in rows: each panel is mirrored, has a small gap, and is turned if that fits better. Paper length is the sum of the row heights. Gave an ASCII example on a 63" roll. Offered to draw this layout in the order's side panel. Asked for the paper roll width, the gap between pieces, whether panels may be turned, and whether the job sheet's fabric line needs metres too. No code changed.

## Outcome

- ✅ Impact: approach agreed in outline; waiting on paper width and gap.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner gives paper width / gap → build paper metres + layout drawing.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
