---
id: 1161
title: Kiosk URL change not on tablet
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "profile-upgrade", "url"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1161-kiosk-url-change-not-on-tablet.general.prompt.md
tests:
 - none
---

## Prompt

please look after this that i changes url but in tbalet changes not relecting

## Response snapshot

From TABLET_KIOSK_PLAN.md (lines 297, 309, 485, 505): a modified profile is not pushed to tablets by Publish alone. Steps: Profiles → Production Kiosk → Modify → URL https://jnsproduction.vercel.app/app (also in the web shortcut itself) → Save → Publish → Associated Groups → Action → Upgrade. Then force the tablet to fetch it: console device → Actions → Scan Now (if shown), or restart the tablet. Check the console's profile status for the device (should be Succeeded/Applied).

## Outcome

- ✅ Impact: steps given from the saved kiosk guide.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: confirm the URL is applied; camera-test Test 1 in kiosk
- 🧠 Reflection: the guide already recorded the Upgrade step.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
