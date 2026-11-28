---
id: 0924
title: ADB step 3 remove screen lock
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","adb","screen-lock"]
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

then ?

## Response snapshot

Step 3 in detail: Settings → Lock screen → Screen lock type → enter current PIN/pattern → None (confirm Remove; biometrics removed too). Swipe is also acceptable but None preferred. Check: power off/on screen opens without PIN. Report back for Step 4 (USB debugging).

## Outcome

- ✅ Impact: step 3 guided.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: step 4 developer options
- 🧠 Reflection: assumed accounts list empty from "then ?"

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
