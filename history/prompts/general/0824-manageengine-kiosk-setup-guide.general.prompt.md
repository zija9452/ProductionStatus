---
id: 0824
title: ManageEngine kiosk setup guide
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","mdm","tablet","camera"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0824-manageengine-kiosk-setup-guide.general.prompt.md
tests:
 - none
---

## Prompt

tareeqa btao , complete , is ka mjhe
(mid-turn) is me camera chl jaye ga ?

## Response snapshot

Researched ManageEngine's official help pages and gave a complete step-by-step guide:
- prerequisites;
- cloud sign-up (free forever up to 25 devices, with every Professional feature including kiosk);
- Android Enterprise / Managed Google Play;
- adding Chrome in Device Mgmt > App Repository;
- a Kiosk profile in Device Mgmt > Profiles (Single Web App with our URL, or Multi-app with Chrome + Camera), with Pause Kiosk Password, restrictions, Wi-Fi and brightness allowed, and no idle refresh so the session survives;
- associating it with a device group;
- a QR template in Enrollment > Android > QR Code Enrollment with automatic group assignment;
- per tablet: factory reset, tap Welcome 6 times, scan the QR, then Admin signs in to the department account;
- a test checklist, exiting the kiosk (home button 4×, then the password, or the recovery key), and removing it.

Camera: ManageEngine documents "Capture from Camera" in its restricted browser once the Self Service app has Camera permission. The Chrome route needs Camera allowed in a multi-app kiosk. Both must be checked on one tablet. Doc gaps are marked as such (the exact Managed Google Play binding path, and auto-granting Chrome's camera permission).

## Outcome

- ✅ Impact: setup guide only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: owner runs the setup on one tablet and reports.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
