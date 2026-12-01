---
id: 1158
title: Camera icon box for Camera role
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "test-print", "ui", "capture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/parts.tsx
 - src/components/work/Shipments.tsx
 - src/components/work/TestPrintPhotos.tsx
 - history/prompts/general/1158-camera-icon-box-for-camera-role.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

add camera icon as in shipment picture

## Response snapshot

Moved CameraPick (wide box with camera icon, camera-only capture) from Shipments.tsx into the shared src/components/requests/parts.tsx and exported it; Shipments imports it from there (no change in look). TestPrintPhotos now shows CameraPick under the photos for the Camera role; the Filing Incharge keeps the "+ Photo" tile. Removed the now-unused `capture` prop from AddFileTile. tsc and eslint pass.

## Outcome

- ✅ Impact: Camera role gets the same camera icon box as Shipment Pictures.
- 🧪 Tests: tsc + eslint pass; device check pending
- 📁 Files: 3 source files
- 🔁 Next prompts: test on tablet with the dummy OR-9301-1 … OR-9305-1
- 🧠 Reflection: shared component avoids two copies of the same box.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
