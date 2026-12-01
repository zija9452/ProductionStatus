---
id: 1130
title: Step 5c associate profile to group
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "profile", "group"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1130-step-5c-associate-profile-group.general.prompt.md
tests:
 - none
---

## Prompt

next

## Response snapshot

Step 5 part B assumed done. Gave part C: link from the group, not the profile page: Device Mgmt → Groups & Devices → Groups → Production Tablets → ⋯ → Associate Profile → Production Kiosk → Select / Associate. Check: Profiles → Production Kiosk → Associated Groups (1). Reminder: later profile changes need Associated Groups → Action → Upgrade. Next: Step 6 QR template.

## Outcome

- ✅ Impact: guidance only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: Step 6 QR.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
