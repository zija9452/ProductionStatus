---
id: 1156
title: Camera only capture for photos
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "shipment-photos", "capture", "file-input"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/parts.tsx
 - src/components/work/TestPrintPhotos.tsx
 - src/components/work/Shipments.tsx
 - history/prompts/general/1156-camera-only-capture-for-photos.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

ok perfect ,

## Response snapshot

Made photo picking camera-only:
- AddFileTile gets an opt-in `capture` prop (other screens unchanged).
- TestPrintPhotos: capture="environment" only when the role is Camera (Filing Incharge unchanged).
- Shipments CameraPick: capture="environment" (Shipment Pictures; Admin on PC still gets the file picker).
Type check passed. Needs a test on a real phone/kiosk tablet.

## Outcome

- ✅ Impact: Camera and Shipment Pictures open the back camera directly, no gallery.
- 🧪 Tests: tsc --noEmit pass; device test pending
- 📁 Files: 3 source files + PHR
- 🔁 Next prompts: test on the tablet in kiosk mode
- 🧠 Reflection: kiosk must allow the camera app or nothing opens.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
