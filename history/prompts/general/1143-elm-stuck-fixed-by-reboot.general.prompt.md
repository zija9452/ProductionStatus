---
id: 1143
title: ELM stuck, fixed by reboot
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "samsung", "elm", "adb", "troubleshooting"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1143-elm-stuck-fixed-by-reboot.general.prompt.md
tests:
 - adb: Android time auto, ping 8.8.8.8 OK, DNS for secb2b.com ELM servers + mdm.manageengine.com OK
 - adb: Device Owner = com.manageengine.mdm.android
 - screencap: ELM License Activation stuck at 15% (CorporateDeviceSetupActivity)
 - am force-stop had no effect (device owner app); adb reboot → app moved to "USB debugging Detected" (WarningActivity), shield icon in status bar
 - settings put global adb_enabled 0 + development_settings_enabled 0 → adb disconnected
---

## Prompt

kr di on

## Response snapshot

With USB debugging on, checked from laptop: internet, DNS to Samsung ELM servers and ManageEngine, auto date/time, Device Owner all fine. Tablet screenshot showed ELM License Activation stuck at 15%; Samsung klmsagent process never started. Force-stop did nothing (device owner app), so rebooted the tablet via adb. After boot the Self Service app was past ELM and showed "USB debugging Detected" with a managed shield icon. Turned off USB debugging + Developer options from the laptop. Next: unplug cable, open Self Service / wait, check console Enrollment → Devices status changes from "Awaiting Device Activation" to Managed, then kiosk should lock and app open.

## Outcome

- ✅ Impact: enrollment unstuck (pending owner confirmation of console status).
- 🧪 Tests: listed above
- 📁 Files: this PHR
- 🔁 Next prompts: tablet/console status after unplugging.
- 🧠 Reflection: for ELM stuck, a restart is the first fix; add to the handover guide if confirmed.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
