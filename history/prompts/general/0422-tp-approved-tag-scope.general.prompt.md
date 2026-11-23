---
id: 0422
title: TP approved green tag scope
stage: explainer
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print", "worklist", "explainer"]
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

or tp approved k box ki bt krrhi hun jo green color ka hota he sath

## Response snapshot

The green "TP APPROVED" tag (WorkList.tsx:103) shows only while the approved order is with Admin, the Filing Incharge or the designer; it goes once the order moves to Printing and the production stages, so production never sees it. Found a gap: it is not shown while the order is with the Filing Checker (at = "checker"), then comes back at the Incharge. Offered to add the Checker.

## Outcome

- ✅ Impact: owner knows where the tag shows
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: add "checker" to the tag's holders if wanted
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
