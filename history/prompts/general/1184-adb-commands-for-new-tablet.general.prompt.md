---
id: 1184
title: ADB commands for new tablet
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "adb", "device-owner", "enrollment"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1184-adb-commands-for-new-tablet.general.prompt.md
tests:
 - none
---

## Prompt

(pasted) adb install -r MDMAndroidAgent.apk — Installs the ManageEngine app on the tablet. 2) adb shell dpm set-device-owner com.manageengine.mdm.android/com.manageengine.mdm.framework.deviceadmin.DeviceAdminMonitor — Makes ManageEngine the "Device Owner" … WARNING: hard to undo …

 ye sb commands run krni he n

## Response snapshot

Yes, both, in that order, but only once per NEW tablet; not again on SM-T510 (already done). Before: tablet prep (all accounts removed, screen lock None, USB debugging on, Allow USB debugging) and `adb devices` must show "device". Both are in kiosk-adb\platform-tools\makedeviceowner.bat. After: USB debugging off → Self Service → Scan QR (Production Tablets QR) → permissions (Self Service only) → restart if ELM stuck. From TABLET_KIOSK_SESSION_2026-11-30.md section 3–4. Offered to run them when the tablet is plugged in.

## Outcome

- ✅ Impact: confirmed command steps per tablet.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: plug next tablet, run checks
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
