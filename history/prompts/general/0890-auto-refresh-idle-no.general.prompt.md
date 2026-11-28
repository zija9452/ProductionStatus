---
id: 0890
title: Auto-refresh after idle set No
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","web-shortcut"]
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

Auto-Refresh Web Shortcuts after Idle Timeout  : Yes No ye off hi ?

## Response snapshot

Yes, keep No (plan: "Refresh browser if idle → OFF"): idle refresh can wipe session/cookies causing logout and loses half-filled form input; the app has its own live updates.

## Outcome

- ✅ Impact: confirmed setting.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: publish + associate
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
