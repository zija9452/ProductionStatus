---
id: 1175
title: Wi-Fi is in kiosk settings
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "wifi"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1175-wifi-is-in-kiosk-settings.general.prompt.md
tests:
 - none
---

## Prompt

lekin wifi nhi tha na us me

## Response snapshot

Right, Wi-Fi is not in Device Restrictions. It is in the kiosk's own small menu: Production Kiosk → Modify → Kiosk → Settings (next to General Settings / Device Restrictions); turn "Show Kiosk Settings" ON to see the list; there Wi-Fi = No, Add Wi-Fi Network = No. Not the far-left "Restrictions"/"Wi-Fi" profile items. From TABLET_KIOSK_PLAN.md 213, 271–286.

## Outcome

- ✅ Impact: location of Wi-Fi setting given.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: Save/Publish/Upgrade, test
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
