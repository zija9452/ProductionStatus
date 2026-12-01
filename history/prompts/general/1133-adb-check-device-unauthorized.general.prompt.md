---
id: 1133
title: ADB check, device unauthorized
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "adb", "usb-debugging"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1133-adb-check-device-unauthorized.general.prompt.md
tests:
 - adb devices -l → R52M60YW0JD unauthorized
---

## Prompt

ok , dpne 9 takss , ab tm chehck kr lena k wo files sahi hon

## Response snapshot

Ran adb devices: tablet R52M60YW0JD seen but "unauthorized" (ADB server had just started, so the Allow USB debugging prompt shows now). Asked the owner to unlock the tablet, tick "Always allow from this computer" and press Allow; if no prompt, unplug/replug or toggle USB debugging / Revoke USB debugging authorizations. Then Claude will check accounts, users, WebView/Chrome version and device owner, and only run makedeviceowner.bat after the owner says go (hard to undo). Grammar fix given.

## Outcome

- ✅ Impact: diagnosis only; nothing changed on tablet.
- 🧪 Tests: adb devices
- 📁 Files: this PHR
- 🔁 Next prompts: re-run checks after Allow.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
