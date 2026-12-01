---
id: 1170
title: Live camera technique explained
stage: explainer
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "getUserMedia", "canvas", "explain"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1170-live-camera-technique-explained.general.prompt.md
tests:
 - none
---

## Prompt

and what the technique is being used >??

## Response snapshot

Explained LiveCamera simply: browser Camera API getUserMedia (MediaDevices) opens the back camera as a live stream into a <video>; tap = video.pause() (instant freeze); a <canvas> copies that frame (drawImage) and canvas.toBlob makes a JPEG; wrapped as a File and given to the same upload code as before (Cloudinary on Save). No file input, so no gallery. Needs https + camera permission; stream stopped on close.

## Outcome

- ✅ Impact: technique explained.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: deploy and test
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
