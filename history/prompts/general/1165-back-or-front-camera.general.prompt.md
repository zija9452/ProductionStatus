---
id: 1165
title: Back or front camera
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "getUserMedia", "explain"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1165-back-or-front-camera.general.prompt.md
tests:
 - none
---

## Prompt

back camera or front camera?

## Response snapshot

Back camera: LiveCamera asks for facingMode "environment" (ideal), so it opens the back camera; only if a device has no back camera does it use the front one. There is no switch button; offered to add one if needed.

## Outcome

- ✅ Impact: answered.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: deploy and test
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
