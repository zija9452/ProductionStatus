---
id: 0809
title: Tablet kiosk for production staff
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["pwa","kiosk","tablet","deployment"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0809-tablet-kiosk-for-staff.general.prompt.md
tests:
 - none
---

## Prompt

to me kia krun , actually mjhe apne pd k staff me deni he ye app tablet me kr k , and don want k wo koi or app ya kch or setting me jayen us tablet ki , to me kia krun ?

## Response snapshot

Explained that locking the tablet is a device setting (kiosk mode), not something the app can do. Options: Android screen/app pinning (free, but easy to undo), a kiosk app such as Fully Kiosk Browser (recommended for a few Android tablets: PIN-locked exit, site locked, start page and auto-start), MDM single-app mode for many devices, and iPad Guided Access or MDM single-app mode. From the app side, a manifest, icons and a start page are still needed, and a fixed start URL makes this simpler. Noted that staff sessions last 12 hours and a shared tablet needs each person to sign in with their own username and sign out. Asked whether the tablets are Android or iPad and whether one tablet is shared.

## Outcome

- ✅ Impact: guidance only, no code change.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: tablet type and sharing answer, then build the manifest and start page.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
