---
id: 0644
title: Disable save until pictures added
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "pictures", "ui", "validation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
 - history/prompts/general/0644-disable-save-until-pictures.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
 - Playwright (Edge): Save disabled with none, disabled with only a shipment picture, enabled with both (not saved)
---

## Prompt

and the save button is also enabled when i didn't not add something , please unable when i do not add

## Response snapshot

PicturesForm's head-bar Save is now disabled until both Shipment picture and Box image have at least one picture (both are required), with a hover title explaining why. The same applies to Admin's Edit pictures. Checked in the browser for all three states.

## Outcome

- ✅ Impact: Save can't be pressed until both kinds are added
- 🧪 Tests: tsc, browser state check
- 📁 Files: Shipments.tsx
- 🔁 Next prompts: real upload test, deploy, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, browser check PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
