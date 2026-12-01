---
id: 1149
title: No home button on setup
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "enrollment", "troubleshooting"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1149-no-home-button-on-setup.general.prompt.md
tests:
 - none
---

## Prompt

home button nhi he na ,

## Response snapshot

Normal: during setup the app hides Home so nobody leaves it. Options: swipe up from the bottom edge to show the buttons; else hold Power → Restart (helped before), after restart the app opens by itself; then read the screen. Still need a phone photo of the screen (path via WhatsApp Web) to say exactly what to tap.

## Outcome

- ✅ Impact: guidance only; waiting for photo.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: photo path.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
