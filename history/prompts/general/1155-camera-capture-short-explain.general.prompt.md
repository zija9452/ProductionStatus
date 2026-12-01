---
id: 1155
title: Camera capture short explain
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "shipment-photos", "explain"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1155-camera-capture-short-explain.general.prompt.md
tests:
 - none
---

## Prompt

i did not understand , plz in short

## Response snapshot

Short version: today both roles (Camera, Shipment Pictures) let the phone choose Camera or Gallery. Not camera-only. Fix: one small setting makes it open the camera directly; downside is one photo per tap. Asked whether to make the change.

## Outcome

- ✅ Impact: Re-explained simply; no code changed.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: user yes/no on camera-only change
- 🧠 Reflection: keep answers very short for this user.

## Evaluation notes (flywheel)

- Failure modes observed: first answer too long
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): shorter first answers
