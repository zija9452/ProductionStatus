---
id: 1173
title: Device restrictions values
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "device-restrictions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1173-device-restrictions-values.general.prompt.md
tests:
 - none
---

## Prompt

Status Bar: Allow Restrict Status Bar expansion : Allow Restrict Power Button  9: Allow Restrict Back : Allow Restrict Home button  9: Allow Restrict Heads-up notifications: Allow Restrict Task Manager   9: Allow Restrict SIM Unlock : Allow Restrict Unlock device without passcode 9 : Allow Restrict Display app crash dialogs 9: Allow Restrict Multi Window  : Allow Restrict Stay awake while charging: Yes No

## Response snapshot

Values from TABLET_KIOSK_PLAN.md 256–269: Status Bar Restrict, Status Bar expansion Restrict, Power Button Allow (must), Back Allow, Home button Allow (must), Heads-up notifications Restrict, Task Manager Restrict, SIM Unlock leave default, Unlock device without passcode Restrict, Display app crash dialogs Restrict, Multi Window Restrict, Stay awake while charging No. None of these is Wi-Fi; Wi-Fi is under Kiosk → Settings.

## Outcome

- ✅ Impact: values given.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: Kiosk → Settings Wi-Fi No; Save/Publish/Upgrade
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
