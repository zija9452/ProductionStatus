---
id: 0919
title: Enroll without reset, important data
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","adb","backup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - TABLET_KIOSK_PLAN.md
tests:
 - none
---

## Prompt

me bina reset k chlana chahti hun , qk manager ne kaha he is me imp data he , to ab ?

## Response snapshot

Read ME ADB provisioning doc (updated 2026-08-13). Warned: even without reset, after kiosk the data is not reachable on the tablet, and Remove Device later wipes it, so back up to laptop first (USB File transfer: DCIM, Download, Documents; app data needs in-app backup). Then ADB route: remove Google + Samsung accounts, remove screen lock, USB debugging, internet on for Samsung Knox, platform-tools + provisioning zip + agent APK, makedeviceowner.bat, update Play, Self Service → Scan QR. Offered to prepare the files on the laptop. Added data/Knox note to plan 6.2.

## Outcome

- ✅ Impact: owner knows the no-reset path and the backup need.
- 🧪 Tests: none
- 📁 Files: TABLET_KIOSK_PLAN.md
- 🔁 Next prompts: backup done / prepare ADB files
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
