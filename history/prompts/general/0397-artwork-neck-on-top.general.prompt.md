---
id: 0397
title: Artwork neck part on top
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "job-sheet", "layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/work/Artwork.tsx (pass)
---

## Prompt

neck ho to sb se top pr aye front back k center or top me

## Response snapshot

layout() now pulls any part whose name contains "neck" into its own top row, centred above Front/Back and smaller (row grow 0.8 with other rows, 0.45 with only Front/Back, full when it is the only part); the other parts use the old layout (mainLayout).

## Outcome

- ✅ Impact: neck prints at the top centre of the artwork
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/work/Artwork.tsx
- 🔁 Next prompts: owner check of neck size
- 🧠 Reflection: match is by name (/neck/i), so "Neck label" also goes on top

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
