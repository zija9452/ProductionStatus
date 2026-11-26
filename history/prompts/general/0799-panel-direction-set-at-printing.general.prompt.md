---
id: 0799
title: Panel direction set at Printing
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["printing-paper", "fabric-use", "to-confirm"]
links:
  spec: specs/017-customer-catalog/fabric-paper-calculation.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/017-customer-catalog/fabric-paper-calculation.md
tests:
 - none
---

## Prompt

grain stretch jersey me bhi dekha jata he ?? ye sor no ? short me
cutting nhi printing se , qk print to wo kr dety hen or transfer whi print fabric pr , or cutting me to panel alg krne hoty hen bs

## Response snapshot

Agreed: the panels' direction is set on the paper layout at Printing. Transfer presses it as it is, and Cutting only separates the panels. So the turning question goes to Printing, and the fabric layout is most likely the same as the paper layout. The doc's questions 1 and 5 were updated to say so.

## Outcome

- ✅ Impact: doc points the question to the right department.
- 🧪 Tests: none
- 📁 Files: fabric-paper-calculation.md
- 🔁 Next prompts: Printing's answer.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: had named Cutting instead of Printing.
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
