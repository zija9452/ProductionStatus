---
id: 0641
title: Picture save button on top
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "pictures", "ui", "consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
 - history/prompts/general/0641-picture-save-button-top.general.prompt.md
tests:
 - npx tsc --noEmit
 - eslint src/components/work/Shipments.tsx
---

## Prompt

but put the save picture button on top , just like we did on every user acc for consistency

## Response snapshot

PicturesForm now opens with a right-aligned Cancel + "Save pictures" row (h-11 px-6, like the Shipment form), then the error, then a new `head` slot (Shipment ID + Customer for Shipment Pictures), then the two camera boxes. This also applies to Admin's Edit pictures. Fixed two JSX elements that an earlier edit had left on one line.

## Outcome

- ✅ Impact: Save at the top, matching other panels
- 🧪 Tests: tsc, eslint
- 📁 Files: Shipments.tsx
- 🔁 Next prompts: browser check, upload test, deploy
- 🧠 Reflection: AdminList's panel has no header action slot, so the row sits at the top of the panel body

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): see tests
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
