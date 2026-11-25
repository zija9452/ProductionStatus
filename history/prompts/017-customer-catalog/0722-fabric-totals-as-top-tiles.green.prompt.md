---
id: 0722
title: Fabric totals as top tiles
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx (totals line removed; one tile per fabric under the Fabric use heading)
tests:
 - tsc, eslint clean; Edge screenshot
---

## Prompt

Polyzone 160 GSM: 1.99 kg · 19 pcs · 1 order · 9 pcs not measured ye na aye , alg se uper headin

## Response snapshot

Removed the totals line above the table. Each fabric's total now sits on its own at the top, under the "Fabric use" heading, as a tile in the Overview tiles' look:
- the fabric with "needed" or "used"
- a big kg figure
- pcs and orders
- the pcs not measured, in red

With a fabric filtered, only its tile shows.

## Outcome

- ✅ Impact: totals as a heading block on top
- 🧪 Tests: tsc/eslint; screenshot checked
- 📁 Files: 1
- 🔁 Next prompts: commit/deploy
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
