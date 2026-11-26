---
id: 0817
title: Free kiosk recommendation
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","tablet","mdm"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0817-free-kiosk-recommendation.general.prompt.md
tests:
 - none
---

## Prompt

mjhe koi pinning unpinning nhi chahiye he na , abhi hm ye use kren hen is k nuksan plus faiday btao , or recpmmend kro meri app k liye koi ??Fully Single App Kiosk

## Response snapshot

Pros and cons of app pinning (free and quick, but lost on restart, shares one PIN, no central control). Recommended FreeKiosk (open source, MIT, Android 8+): Device Owner set once with one ADB command, then a true single-app kiosk on our URL that survives restarts, with a PIN-protected exit. Its WebView needs testing for file and camera uploads (camera and shipment.pictures accounts). Second choice: ManageEngine MDM free edition (up to 25 devices; kiosk said to be included, to be verified), which gives central control and needs a factory reset to enrol. For iPad, Apple Configurator single-app mode (needs a Mac). Web search used; sources cited.

## Outcome

- ✅ Impact: recommendation only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: try FreeKiosk on one tablet.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
