---
id: 0399
title: Artwork instruction block width wrap
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "instructions", "resize"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
 - src/app/(staff)/app/artwork-actions.ts
 - src/lib/db/schema/request.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

text add kr wa dia ab mjhe use 2 line me split krna he to kia krun

## Response snapshot

Instruction blocks get a right-edge width handle (hover): drag in to narrow the block so the text wraps onto more lines; double-click resets to the text's own width. Width saved as notesLayout[dept].w in page px (40–700); moving/resetting a block keeps its width.

## Outcome

- ✅ Impact: designer can split an instruction over 2+ lines
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: Artwork.tsx, artwork-actions.ts, schema/request.ts
- 🔁 Next prompts: owner check; maybe a manual line break in the text if wanted
- 🧠 Reflection: assumed "text" = instruction text (just added); header lines not covered

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
