---
id: 1129
title: Step 5b restrictions and settings
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "profile", "restrictions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1129-step-5b-restrictions-settings.general.prompt.md
tests:
 - none
---

## Prompt

next

## Response snapshot

Step 5 part A assumed done. Gave part B, still on the Kiosk page: Device Restrictions table (Status Bar Restrict, Status Bar expansion Restrict, Power Allow, Back Allow, Home Allow, Heads-up Restrict, Task Manager Restrict, Multi Window Restrict, rest default) and Settings (Show Kiosk Settings ON → Wi-Fi Yes, Add Wi-Fi Network Yes, Brightness Yes, Orientation + Screen Timeout User Controlled, rest No). Then Save → Publish. Next: part C (associate profile to group).

## Outcome

- ✅ Impact: guidance only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: Step 5 part C.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
