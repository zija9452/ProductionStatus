---
id: 1200
title: Progress line over tick fix
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "ui", "bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TrackingBox.tsx
tests:
 - eslint: pass
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye tick pr ui q kharab ho rhi he

## Response snapshot

Cause: the next step connector line (absolute, later in the DOM) was painted over the current step box, cutting through the tick. Fix: step box relative z-10 so the boxes sit above the lines. Kept square boxes (owner rule: no rounding).

## Outcome

- ✅ Impact: tick no longer crossed by the line
- 🧪 Tests: eslint
- 📁 Files: TrackingBox.tsx
- 🔁 Next prompts: n/a
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: stacking order bug
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
