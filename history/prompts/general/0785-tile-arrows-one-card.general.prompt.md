---
id: 0785
title: Tile arrows one card
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "ui", "tiles"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - tsc clean
---

## Prompt

\<> ye click krne se ke ke kr k agy brhe na tile , sb ek sath q ho rhe hen

## Response snapshot

The ‹ › arrows on the fabric cards used to scroll a whole screen at a time. They now move one card per click: the card's width plus the gap, with the snap keeping each card's edge aligned.

## Outcome

- ✅ Impact: one card per click.
- 🧪 Tests: tsc clean
- 📁 Files: FabricUse.tsx
- 🔁 Next prompts: browser look.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
