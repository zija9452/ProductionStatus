---
id: 0823
title: MDM lock offline and real world
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","mdm","tablet"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0823-mdm-lock-offline-real-world.general.prompt.md
tests:
 - none
---

## Prompt

mtlb , interbet chahiye he , agr tablet me internet nhi to khul jaye ga lock ?? real world me kia use kia jata he to ?

## Response snapshot

No, the lock does not open without internet. The MDM writes the kiosk policy onto the device (Device Owner / lock task), and the tablet enforces it offline. Internet is only needed to change settings or send new ones. Our app needs internet anyway to load data, so the internet point does not matter for the lock. In the real world, businesses (shops, restaurants, warehouses, factories) use Android Enterprise "dedicated device" kiosks through an MDM. Big companies use paid tools (Intune, SOTI, Workspace ONE, Scalefusion, Hexnode, ManageEngine); small ones use Fully Kiosk or a free-tier MDM. iPads use Apple Business Manager with an MDM, or Guided Access. Pinning is a quick fix, not a real setup. For this owner: ManageEngine free on one tablet first.

## Outcome

- ✅ Impact: explanation only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: ManageEngine trial result.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
