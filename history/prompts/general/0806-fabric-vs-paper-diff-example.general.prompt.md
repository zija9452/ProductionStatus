---
id: 0806
title: Fabric vs paper diff example
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric","paper","comparison"]
links:
  spec: specs/017-customer-catalog/fabric-paper-calculation.md
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0806-fabric-vs-paper-diff-example.general.prompt.md
tests:
 - none (read-only scratch script on estimateOrders(), orderFabric, layOut; temp file removed)
---

## Prompt

ok , diff btao ge k kitn a rhe hen paper and fabric m , koi example se ,code me data ki hi , or fabric q kam a rha he ?

## Response snapshot

Ran the app's own functions on 8 Estimate orders from the DB, with the fabric area turned into metres on a 60" roll for comparison. OR-1690-1 (19 pcs, Polyzone 160) gave fabric 42,546 in² ≈ 18.01 m (4.39 kg) and paper 18.64 m (+0.63 m, 3.5%). OR-9033-1 (35 pcs, mostly 2XL/3XL) gave 40.06 m against 45.91 m (+5.85 m, 14.6%). Across the 8 orders, paper was 3–15% more. Fabric comes out lower because it counts only panel area (+0.5" margin, about 5% extra) as if the fit were perfect. Paper counts the real layout: the empty space between panels (7–17%) and the 0.5" roll edges. Big sizes waste more on a 60" roll. If fabric used the paper layout, OR-1690-1 would be 18.64 × 1.524 × 0.160 ≈ 4.55 kg instead of 4.39 kg.

## Outcome

- ✅ Impact: explanation with real numbers, no code change.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: decide whether fabric should come from the paper layout (open question 1).
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
