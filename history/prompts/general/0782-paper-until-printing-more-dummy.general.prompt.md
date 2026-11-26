---
id: 0782
title: Paper until Printing, more dummy
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "dummy-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/fabric-use.ts
 - src/lib/domain/paper-layout.ts
 - src/lib/domain/fabric-use.ts
 - src/components/work/FabricUse.tsx
 - scripts/seed-dummy-paper.mts
 - tests/unit/paper-layout.test.ts
 - tests/unit/fabric-use.test.ts
 - PROGRESS.md
tests:
 - full suite 710 passed
---

## Prompt

All orders from Admin up to Transfer, and shortfalls waiting for Transfer · by order date estimate me paper jb tk printing se na nikl jaye or fabric transfer se na nikl jayen , tb tk count hota he
(mid-turn) do or fabric ki entry kro or un k orders ki bhi

## Response snapshot

Paper is now counted in Estimate only until Printing; fabric is counted until Transfer.
- **Estimate:** a printed order, or a shortfall printed again, shows "Printed" and adds no paper.
- **Consumed:** also lists orders that went through Printing only. Their paper is used; fabric shows "At Transfer" (0 kg) and stays out of the fabric cards. The date is the Transfer day, or the Printing day if Transfer has not happened.
- The texts were updated, and one new test was added.

Seed: two fabrics were added (Micro Mesh 150, Lycra 220) and the dummy orders went up to 40, six of them printed but waiting at Transfer.

On Neon: Estimate has 18 rows, 6 of them Printed. Consumed has 30 rows, 6 of them printed only. Paper used is 825.81 m against an estimate of 790.22 m.

## Outcome

- ✅ Impact: paper and fabric each end at their own stage.
- 🧪 Tests: 710 passed
- 📁 Files: see list
- 🔁 Next prompts: browser look.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
