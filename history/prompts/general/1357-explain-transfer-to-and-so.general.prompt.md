---
id: 1357
title: Explain transfer to and so
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["grammar","explainer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1357-explain-transfer-to-and-so.general.prompt.md
tests:
 - none
---

## Prompt

- Use "transfer to", not "transfer in".
- Drop the "so" in "if not, so how". English doesn't need it. what does it mean?

## Response snapshot

Explained: "to" shows movement toward a place, "in" shows staying inside; examples (send to, move to, go to vs live in, is in). "Drop" means remove; Urdu "agar nahi, to..." makes speakers add "so", but English goes straight to the question after "If not,". Examples given. Grammar fix: "What does it mean?" already correct; capital W.

## Outcome

- ✅ Impact: Grammar points explained; no code changes.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: none
- 🧠 Reflection: Used Urdu link to explain the extra "so".

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
