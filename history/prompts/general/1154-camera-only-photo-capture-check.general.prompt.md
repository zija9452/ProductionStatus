---
id: 1154
title: Camera only photo capture check
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "shipment-photos", "file-input", "capture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1154-camera-only-photo-capture-check.general.prompt.md
tests:
 - none
---

## Prompt

camera and shipment picture jo role he , us me pic kese lete hen ? image or capture environment he ?? qk bs camera chahiye he us me

## Response snapshot

Checked the code. Both roles use a plain file input with accept="image/*" and no capture attribute:
- Camera role: src/components/work/TestPrintPhotos.tsx:124 (AddFileTile, input in src/components/requests/parts.tsx:97)
- Shipment Pictures: src/components/work/Shipments.tsx:330 (CameraPick)
So the phone asks "Camera or Gallery". Adding capture="environment" would open the back camera directly. Trade-offs: one photo per tap (multiple is ignored when capture is set), PC ignores it, and in the kiosk the camera app must be allowed. Offered to make the change; no code changed yet.

## Outcome

- ✅ Impact: Answered; change offered, not made.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: add capture="environment" to the two inputs if user agrees
- 🧠 Reflection: AddFileTile is shared, so capture must be an opt-in prop.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): opt-in capture prop on AddFileTile
