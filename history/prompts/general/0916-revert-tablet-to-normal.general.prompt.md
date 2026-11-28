---
id: 0916
title: Revert tablet to normal
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","rollback"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - TABLET_KIOSK_PLAN.md (read only)
tests:
 - none
---

## Prompt

or htana ho tab se ye cheez normal krna ho wapis to?'

## Response snapshot

Three levels: (1) temporary: Home x4 + Pause Kiosk Password, Resume from console; (2) remove kiosk but keep managed: disassociate profile from group / move device out; (3) fully normal: Enrollment → Devices → Remove Device / wipe; on fully managed (device owner) Android, removing management factory-resets the tablet, then it's a normal tablet with Gmail etc. Also staff cannot do any of these without password/console.

## Outcome

- ✅ Impact: rollback path clear before enrollment.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: reset + enroll
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
