---
id: 0778
title: Dummy orders and rename
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "dummy-data", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dummy-paper.mts
 - src/components/work/FabricUse.tsx
 - PROGRESS.md
tests:
 - loader check on Neon (estimate 13 rows, consumed 19 rows)
---

## Prompt

order dal do dher saray , ta k andaza ho jaye , dummy data dal do
(mid-turn) write fabric and paper use, instead of fabric use

## Response snapshot

Added scripts/seed-dummy-paper.mts. It copies OR-1690-1 (its style and panel sizes) into 30 orders, OR-9001-1 … OR-9030-1 titled "DUMMY … Kit", spread over the DUMMY customers, with 4 fabrics and random sizes.
- 12 are before Transfer (Estimate).
- 18 went through Printing and Transfer 1–44 days ago (Consumed). Their print runs are on 60" or 64" rolls; some are in sq ft, and some have a test print, which is not counted.

`clean` removes them. On Neon, Estimate has 13 rows and Consumed has 19 in the last 30 days, each taking about 1.2–1.6 s. The heading was renamed to "Fabric and paper use".

## Outcome

- ✅ Impact: plenty of data to judge the page.
- 🧪 Tests: loader check
- 📁 Files: see list
- 🔁 Next prompts: browser look; clean when done.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
