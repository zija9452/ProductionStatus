---
id: 0830
title: ManageEngine app name
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","mdm"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0830-manageengine-app-name.general.prompt.md
tests:
 - none
---

## Prompt

kia nam he app ka , playstore pr mil jaye gi ?

## Response snapshot

Two parts. The owner's control panel is a website (ManageEngine MDM Plus Cloud), with no app. The tablet app is "ManageEngine MDM Self Service" (formerly ME MDM), which is on the Play Store. For kiosk it must not be installed from the Play Store by hand: a QR scan on a reset tablet installs it automatically as device owner. A Play Store install makes it an ordinary app and the kiosk will not lock.

## Outcome

- ✅ Impact: answer only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: sign up.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
