---
id: 0821
title: Upload roles tablet plan
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","tablet","upload"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0821-upload-roles-tablet-plan.general.prompt.md
tests:
 - none
---

## Prompt

meri app shipment and photographer and designer ko need hoti he pics upload krni ki ,

## Response snapshot

Split the devices by need. Production stages with no uploads (printing, transfer, cutting, receiving, stitching, finishing, packing) go on FreeKiosk with Device Owner. Uploaders (shipment, shipment.pictures, camera) wait for the camera test: if the in-page camera works in FreeKiosk, build the in-app camera and keep FreeKiosk; if it fails, use the Chrome-installed app locked with ManageEngine's free kiosk (to verify), or pinning as the last free option. Designers (mockup and filing) upload artwork files from a PC, so they need no kiosk; asked to confirm that they are on PCs.

## Outcome

- ✅ Impact: plan only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: camera test result; confirm designers are on PCs.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
