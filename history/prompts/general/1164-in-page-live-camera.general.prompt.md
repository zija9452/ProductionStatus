---
id: 1164
title: In-page live camera
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "kiosk", "getUserMedia", "shipment-photos", "test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/LiveCamera.tsx
 - src/components/requests/parts.tsx
 - src/components/work/Shipments.tsx
 - history/prompts/general/1164-in-page-live-camera.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

ok, perfect . Changes has reflected now . so whats the solution of camera capture environemnt ? because i want to show just a camera. not a files . becuase users in my company will change the setting and misuse the pictures

(mid-turn) what fix are you talking about ? and whats the flow of this process?? the ui will remain same ??

## Response snapshot

Built an in-page camera: new src/components/ui/LiveCamera.tsx (full-screen live view via getUserMedia, back camera, round "Take photo" button, "N taken" count, Done/Close, clear errors if the camera is blocked/missing/busy). CameraPick (parts.tsx) now opens LiveCamera instead of a file input, so no gallery/files at all; `files` prop keeps the file picker for Admin editing shipment pictures on a PC (Shipments.tsx ShipmentView). Used by Camera role (TestPrintPhotos) and Shipment Pictures. Same camera box UI; only what opens on tap changes. Explained flow; needs deploy + kiosk camera permission.

## Outcome

- ✅ Impact: staff can only take new photos; no gallery upload from the app.
- 🧪 Tests: tsc + eslint pass; not tested on tablet
- 📁 Files: 1 new + 2 changed
- 🔁 Next prompts: deploy and test in kiosk
- 🧠 Reflection: WebView ignores capture, so getUserMedia is the only page-side way.

## Evaluation notes (flywheel)

- Failure modes observed: lint set-state-in-effect, fixed by deriving the no-API error
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
