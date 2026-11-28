---
id: 0880
title: Allowed apps dropdown, add shortcut
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","web-shortcut"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (54).png"

## Response snapshot

Dropdown open on Apps tab showing MDM Self Service; told owner not to select it (that would lock tablet into agent app). Close dropdown, click "+ Add web shortcut(s)" link to create the shortcut first, then pick it under the Web Shortcuts tab. Asked for screenshot of the add-shortcut window.

## Outcome

- ✅ Impact: prevented wrong kiosk app choice.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: web shortcut window screenshot
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
