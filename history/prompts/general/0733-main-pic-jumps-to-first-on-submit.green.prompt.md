---
id: 0733
title: Main pic jumps to first on submit
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["ui", "uploads", "make-main", "designer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ActionBox.tsx
tests:
 - npx tsc --noEmit (clean)
 - npx eslint src/components/work/ActionBox.tsx (clean)
---

## Prompt

ek ui ka chota sa masla he , make main pics ka , jese mene 3rd pic ko make main kr k upload submit kia he to loading k wakt ui end me 1st pr le ati he , amin pic whi rehti he jo mene ki , lekin ui q aesa krti he ?

## Response snapshot

Cause: "Make main" stored the picture's tmp id; Submit uploads it and the tile switches to its draft id, so the stored pick no longer matched and the screen fell back to the first picture while loading. The server got the right main (tmp → draft id mapping at submit). Fix: keep the pick by `u.tmp` and match it against tmp or draftId in `mainOf`; removed unused `picIds`.

## Outcome

- ✅ Impact: the picked main stays marked while Submit uploads.
- 🧪 Tests: typecheck and lint clean; not tried in the browser.
- 📁 Files: src/components/work/ActionBox.tsx
- 🔁 Next prompts: verify in the designer upload box.
- 🧠 Reflection: identify UI items by an id that does not change during their lifecycle.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
