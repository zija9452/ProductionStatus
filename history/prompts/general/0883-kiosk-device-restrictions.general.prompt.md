---
id: 0883
title: Kiosk device restrictions values
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","restrictions"]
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

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (57).png"

## Response snapshot

Recommended: Status Bar + expansion Restrict; Power Button Restrict; Back Allow (browser back inside site, kiosk still holds); Home button Allow for first test tablet (Pause Kiosk exit uses Home x4; restricting may block it; single-app kiosk relaunches app anyway, verify in T1/T9), Heads-up Restrict, Task Manager Restrict; SIM Unlock, Unlock without passcode, crash dialogs leave default; Multi Window Restrict; Stay awake while charging Yes if tablets stay plugged in. Deviation from plan (Home) explained. Next: Settings tab screenshot.

## Outcome

- ✅ Impact: restrictions chosen with lockout risk reduced.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: Settings tab
- 🧠 Reflection: Home restrict vs Pause Kiosk interaction unverified; test T1/T9.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
