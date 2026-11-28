---
id: 0939
title: Remove paper ten inch allowance
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["printing-paper", "estimation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/paper-layout.ts
 - src/components/work/FabricUse.tsx
 - tests/unit/paper-layout.test.ts
tests:
 - tests/unit/paper-layout.test.ts
---

## Prompt

nhiye extra wastage q rkhi he ?? fabric me he ??

## Response snapshot

Confirmed fabric has no fixed wastage (only the per-panel cutting margin set on the page). Removed the 10" top/bottom allowance (PAPER_ENDS_IN) from paper: metres = Σ(W+0.5)(H+0.5) ÷ roll width ÷ 39.37. Updated side-panel text and unit test.

## Outcome

- ✅ Impact: Paper estimate has no wastage, like fabric
- 🧪 Tests: paper-layout 4 passed; tsc clean
- 📁 Files: 3 modified
- 🔁 Next prompts: none
- 🧠 Reflection: earlier +10" came from misreading the user's question as a request

## Evaluation notes (flywheel)

- Failure modes observed: misinterpreted a question ("hi btayen ge na ??") as an instruction
- Graders run and results (PASS/FAIL): unit tests PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
