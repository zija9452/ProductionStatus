---
id: 0701
title: Restore ss sports width height
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["width-height", "data-fix", "incident"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - dev DB: panel_size of ss sports · Jersey · Round Neck Jersey (6 Small cells entered; 9 empty rows from the dropped meter columns cleared)
tests:
 - query back: 6 cells with the owner's values
---

## Prompt

data chla gya . ab tm dal do

## Response snapshot

Owned the mistake. The owner had saved ss sports' Round Neck Jersey grid at 08:29, in meters. My meters→inches change (migration 0103) dropped those columns on the assumption that only test data was there, so the values were lost; 9 empty rows were left. Entered the values from their paste for size Small, in inches:
- Front 22.1727 × 31.5556 and Back 22.1727 × 31.5556
- Right and Left Sleeve 17.5 × 10.608
- Neck 18 × 2.25
- Twill Tape 12 × 1.5

The other sizes were empty in the paste, so they stay empty.

## Outcome

- ✅ Impact: owner's values back
- 🧪 Tests: query back
- 📁 Files: DB only
- 🔁 Next prompts: fill the other sizes; commit/deploy
- 🧠 Reflection: before a migration drops a column, query it for real (non-test) rows; never assume only test data

## Evaluation notes (flywheel)

- Failure modes observed: a destructive migration dropped the owner's real data because I had not checked the column
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): count non-test rows before any DROP COLUMN
