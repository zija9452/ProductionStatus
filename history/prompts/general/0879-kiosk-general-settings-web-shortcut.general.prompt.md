---
id: 0879
title: Kiosk general settings web shortcut
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","manageengine","profile","web-shortcut"]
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

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (53).png"

## Response snapshot

Kiosk General Settings: keep Single App Mode; click "+ Add web shortcut(s)", name "J&S Production", URL https://jnsproduction.vercel.app/app, browser restricted access, refresh-if-idle off; select it in Allowed apps; set Pause Kiosk Password and record it; leave Hidden apps / Clear App Data empty. Don't Save yet; next Device Restrictions and Settings tabs. Asked for web shortcut dialog screenshot.

## Outcome

- ✅ Impact: kiosk core settings guided.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: web shortcut dialog screenshot
- 🧠 Reflection: in this UI "Single Web App" = Single App Mode + web shortcut.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
