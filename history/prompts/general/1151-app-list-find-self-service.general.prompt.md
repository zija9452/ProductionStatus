---
id: 1151
title: App list, find Self Service
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "permissions", "troubleshooting"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1151-app-list-find-self-service.general.prompt.md
tests:
 - none
---

## Prompt

kch bhi nhi krrha he kam , bs ye apps ki loist a rhi he

## Response snapshot

The app sent her to an Android special-access list; it waits for ONE line: "Self Service" (ManageEngine, in alphabetical order under S). Steps: scroll to S → tap Self Service → turn on its switch (Allow / Permit usage access / Allow modifying system settings) → press the Back arrow (top-left ← or bottom <) to return to the app; repeat if another list opens. If no Self Service line or nothing changes: hold Power → Restart. Then send a phone photo of what opens.

## Outcome

- ✅ Impact: guidance only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: result / photo.
- 🧠 Reflection: should have explained earlier that only the Self Service line matters in the list.

## Evaluation notes (flywheel)

- Failure modes observed: earlier answers too generic without seeing the screen
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
