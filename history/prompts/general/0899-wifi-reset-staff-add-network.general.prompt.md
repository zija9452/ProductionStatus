---
id: 0899
title: Wi-Fi reset, staff add network
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","wifi"]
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

agr se tablets me wifi hi sb reset ho jayen to hm ne wifi add krne ka option rkha he , it means k wo koi [ass dal kr chla skty hen

## Response snapshot

Yes: with Wi-Fi + Add Wi-Fi Network allowed, anyone on the tablet can open the kiosk settings icon, pick a network and type its password; nothing else opens. Already-enrolled tablets don't need a new QR when Wi-Fi changes (only new enrollments do). Risk: staff could join a personal hotspot, but still only our site opens. Alternative: set Add Wi-Fi Network = No and push Wi-Fi via a console Wi-Fi profile, but if the password changes tablets go offline and can't receive the new profile, needing Pause Kiosk on each. Recommend keeping Yes.

## Outcome

- ✅ Impact: owner understands trade-off.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: QR template form
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
