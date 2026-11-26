---
id: 0776
title: Fabric and paper one tile
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "ui", "tiles"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
 - src/lib/domain/paper-layout.ts
 - src/lib/requests/fabric-use.ts
tests:
 - full suite 709 passed
---

## Prompt

printing and fabric , ek hi tile me dikha dona
(mid-turn) split kr do eaqual
(mid-turn) good but fabric fabric col me aye na

## Response snapshot

The separate paper tile was removed. Each fabric tile is now split into two equal halves:
- **Left, Fabric:** the fabric name, the customer / range line, kg, pieces and orders, and the not-measured count.
- **Right, Printing paper:** Estimate shows metres for each roll (60" / 64"). Consumed shows metres used, the estimate and the difference.

The paper is grouped by fabric (paperByFabric); for Consumed the server sends it by fabric. tsc is clean; 709 tests pass.

## Outcome

- ✅ Impact: one tile per fabric with fabric | paper halves.
- 🧪 Tests: 709 passed
- 📁 Files: see list
- 🔁 Next prompts: browser check.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
