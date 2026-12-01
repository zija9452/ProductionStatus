---
id: 1159
title: Kiosk still shows file chooser
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "kiosk", "capture", "webview", "deploy"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1159-kiosk-still-shows-file-chooser.general.prompt.md
tests:
 - none
---

## Prompt

but in kioskt mode it still ask, file chooser , camera or files

## Response snapshot

Reason 1: the kiosk opens https://jnsproduction.vercel.app/app; the camera-only change is only on this PC (not committed/pushed/deployed), so the tablet runs old code. Reason 2: even after deploy, the kiosk is MDM Secure Browser (a WebView app), and the app, not the site, decides the file chooser; it may ignore `capture`. If it still asks after deploy, the fix is an in-page camera (getUserMedia live preview + "Take photo" button), which never opens the chooser; public/camera-test.html Test 1 checks whether the kiosk allows it. Asked permission to commit + push to deploy.

## Outcome

- ✅ Impact: cause explained; deploy pending user OK.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: push to deploy; test on tablet; if still chooser, build in-page camera
- 🧠 Reflection: always say a change is local-only when the user tests on the live site.

## Evaluation notes (flywheel)

- Failure modes observed: earlier replies did not say the change needs a deploy to reach the tablet
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
