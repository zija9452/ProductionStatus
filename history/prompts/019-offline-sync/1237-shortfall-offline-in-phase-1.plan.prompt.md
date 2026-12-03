---
id: 1237
title: Shortfall offline in phase 1
stage: plan
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "shortfall", "phasing", "decision"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/spec.md
 - specs/019-offline-sync/research.md
 - specs/019-offline-sync/plan.md
 - specs/019-offline-sync/data-model.md
 - specs/019-offline-sync/contracts/sync.openapi.yaml
tests:
 - none
---

## Prompt

well complete and shortfall buttons hi hen pd me , to ye start me hi ho jayen na ?

## Response snapshot

Agreed. Moved all production buttons into phase 1: order Complete, shortfall card "next", and Report shortfall. Checked the code: stage roles use completeOrderStage, moveShortfallAction and reportShortfallAction. Added FR-002/002a/002b and FR-023a/023b, research R11b, plan steps/files, and the data-model and contract kinds. The device runs the same pure domain rules before queueing (e.g. Packing blocked while a shortfall is open). An offline shortfall shows "code after sync". Gave a grammar fix.

## Outcome

- ✅ Impact: Phase 1 now covers every production button.
- 🧪 Tests: none
- 📁 Files: spec.md, research.md, plan.md, data-model.md, contracts/sync.openapi.yaml
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: The owner's domain knowledge simplified the phasing; production tablets become fully offline in phase 1.

## Evaluation notes (flywheel)
