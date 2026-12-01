---
id: 1157
title: Dummy camera test prints
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["camera", "test-print", "seed", "dummy-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dummy-camera.mts
 - history/prompts/general/1157-dummy-camera-test-prints.general.prompt.md
tests:
 - ran scripts/seed-dummy-camera.mts (added 5 orders)
---

## Prompt

test print page me entries dalna , ta k me test kr skun

## Response snapshot

Added scripts/seed-dummy-camera.mts and ran it: 5 dummy orders OR-9301-1 … OR-9305-1 ("DUMMY Camera …"), copied from OR-1690-1, at = camera, test print ready, with the history rows Cutting writes (tp_done to Camera, tp_at_camera to Filing Incharge). OR-9305-1 also has a Filing Incharge "Sent back" row so it shows "↩ Photos again". Remove with the `clean` argument. Log in as the `camera` dev user to test.

## Outcome

- ✅ Impact: Camera role has 5 entries to test camera-only photo capture.
- 🧪 Tests: seed ran OK; UI test by user pending
- 📁 Files: scripts/seed-dummy-camera.mts
- 🔁 Next prompts: test on tablet; run clean when done
- 🧠 Reflection: no order had ever reached Camera, so rows were built from workflow.ts complete().

## Evaluation notes (flywheel)

- Failure modes observed: a stray `cat >` hung a shell command; stopped and rerun
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
