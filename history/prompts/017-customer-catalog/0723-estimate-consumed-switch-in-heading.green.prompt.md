---
id: 0723
title: Estimate consumed switch in heading
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "ui", "layout"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx (Estimate/Consumed switch on the heading row; order: heading → All filters → chips → tiles → table)
tests:
 - vitest 688 passed; tsc, eslint clean; Edge screenshot at the owner's window size
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , e chips neeche buri lg rhi hen , ye neeche nhi hoti na , ise bhi hm filter me kr skty hen , ya koi or better ui ??

## Response snapshot

Did not move Estimate/Consumed into the filters, because it is the main switch of the section and should stay in sight. Moved it to the heading row, on the right, as one segmented switch: "FABRIC USE … [Estimate 1 | Consumed 0]". The order is now:
1. the heading with the switch
2. "All filters" and the margin
3. the filter chips
4. the fabric tiles
5. the table

The round chips under the tile are gone. Offered to move it into the filter panel instead if the owner prefers.

## Outcome

- ✅ Impact: tidier top; the main switch is visible
- 🧪 Tests: pass; screenshot checked
- 📁 Files: 1
- 🔁 Next prompts: owner's look; commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
