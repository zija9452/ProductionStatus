---
id: 0639
title: Remove picture hint text
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "pictures", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
 - history/prompts/general/0639-remove-picture-hint-text.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

Take a photo or choose from the gallery. You can add more than one. remove decs from both

## Response snapshot

Removed the hint line under the camera box, for both Shipment picture and Box image (one shared render function). Updated the code comment.

## Outcome

- ✅ Impact: no hint text under either picture box
- 🧪 Tests: tsc pass
- 📁 Files: Shipments.tsx
- 🔁 Next prompts: browser check, upload test, deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
