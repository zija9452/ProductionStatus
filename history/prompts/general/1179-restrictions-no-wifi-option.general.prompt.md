---
id: 1179
title: Restrictions has no Wi-Fi option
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
 - history/prompts/general/1179-restrictions-no-wifi-option.general.prompt.md
tests:
 - none
---

## Prompt

restriction me no nhi a rha he , wo connect automatically yes or no he bs

## Response snapshot

Good: if there is no Wi-Fi "No" there, nothing to do; nothing blocks Wi-Fi, so no lock-out. "Connect to this Wi-Fi automatically" belongs to the Wi-Fi profile page (giving a network), not a block: Yes if filling that profile, otherwise leave the page. Only place to set No: Kiosk → Settings → Wi-Fi + Add Wi-Fi Network.

## Outcome

- ✅ Impact: confirmed nothing to change in Restrictions.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: Save/Publish/Upgrade + test
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
