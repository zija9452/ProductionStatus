---
id: 1162
title: Where is associated groups
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "profile-upgrade"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1162-where-is-associated-groups.general.prompt.md
tests:
 - none
---

## Prompt

mdm and where is the associated group ?

## Response snapshot

MDM = Mobile Device Management (ManageEngine, the console at mdm.manageengine.com that controls the tablets). Associated Groups: Device Mgmt → Profiles → click "Production Kiosk" name → tab/section "Associated Groups" (one row: Production Tablets) → Action → Upgrade. If the list is empty, associate first: Device Mgmt → Groups & Devices → Groups → Production Tablets row → ⋯ → Associate Profile → Production Kiosk → Select. (From TABLET_KIOSK_PLAN.md 295–309.)

## Outcome

- ✅ Impact: location explained.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: Upgrade done, restart tablet
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
