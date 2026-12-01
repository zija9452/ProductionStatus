---
id: 1050
title: Shortfall after Transfer in Fabric use
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["explainer", "fabric-use", "shortfalls", "estimate", "consumed"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - tests/unit/fabric-use.test.ts (run: 15 passed)
---

## Prompt

but explore iun detail , that we did remove this logic that , okay tell me if we have shortfall and the pice is transfered to transfer acc so whole project or a just one shortfall entry will shown in ?

## Response snapshot

Explored fabricRows / orderFabric (src/lib/domain/fabric-use.ts:113, :162), the server queries (src/lib/requests/fabric-use.ts: WAITING_SHORTFALL :58, redone check :110, estimateOrders :204, consumedPage date rule :233), the side panel (FabricUse.tsx:361, :409), PHRs 0738, 0739 and 0953, and ran tests/unit/fabric-use.test.ts (15 passed).

Answer: the logic was not removed. PHR 0953 (2026-11-28) only removed the "Of it shortfalls" column from the Consumed table. A shortfall found at Transfer or later appears on Estimate as just its own row (its code, pcs · size · part, only its part's fabric), not the whole order. Once its pieces go through Transfer / Cutting again, it leaves Estimate and its fabric is added into the order's single Consumed row (example from 25 Nov testing: OR-1691-1 1.67 kg + OR-1691-1-S1 0.63 kg = 2.30 kg); the side panel lists Order (used), Shortfalls redone, Used so far and each shortfall's status. Exception: if the order itself is not through Transfer yet, Estimate shows two rows (order + shortfall). Flagged: Consumed dates the row by the order's first Transfer day, so a shortfall redone later is counted under the order's old date (it can fall outside the default last-30-days view); offered to change it, nothing changed.

## Outcome

- ✅ Impact: user knows exactly where a shortfall shows before and after its Transfer, and that only a display column was removed. No code changed.
- 🧪 Tests: tests/unit/fabric-use.test.ts, 15 passed
- 📁 Files: none changed
- 🔁 Next prompts: count a redone shortfall on its own Transfer day in Consumed, if the user wants
- 🧠 Reflection: the PHR trail (0738 build, 0739 fix, 0953 column removal) answered "did we remove this logic" better than git, which only has "update" messages.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest fabric-use PASS (15/15)
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
