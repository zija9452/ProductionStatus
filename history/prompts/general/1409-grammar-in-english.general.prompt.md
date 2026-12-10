---
id: 1409
title: Grammar corrections in English
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["grammar", "english"]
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

english me krni thi grmamar

## Response snapshot

Gave the user's last messages rewritten in correct English, side by side, plus the correction of this message.

## Outcome

- ✅ Impact: grammar help given in English
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: future grammar fixes in English
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: grammar was fixed in Roman Urdu instead of English
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): always correct into English
