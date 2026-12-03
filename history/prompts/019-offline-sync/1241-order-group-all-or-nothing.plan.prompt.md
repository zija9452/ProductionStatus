---
id: 1241
title: Order group all or nothing
stage: plan
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "transaction", "rollback", "shortfall", "decision"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/spec.md
 - specs/019-offline-sync/research.md
 - specs/019-offline-sync/data-model.md
 - specs/019-offline-sync/contracts/sync.openapi.yaml
 - specs/019-offline-sync/plan.md
tests:
 - none
---

## Prompt

ab ise kese resolve kren ge? then aesa ho k ek order ar agy brha he or affline or usi m shortfall bhi he to sath agy jayen , wrna pura rollback alg alg na jayen ?

## Response snapshot

Agreed that the owner's idea is best practice (a unit of work). One order's offline actions form one group that the server applies in one transaction, all or nothing. If any part is refused, it all rolls back, the order returns to the worker's list with "Needs attention", and the worker fixes it and sends again; other orders continue. Noted the refactor needed (inner tx versions of completeStage/reportShortfall/moveShortfall, with the online path unchanged) and the edge case where a colleague already completed the order. Updated spec FR-015a, research R11c, data model, contract and plan. Gave a grammar fix.

## Outcome

- ✅ Impact: Ordering edge case resolved with an atomic per-order group.
- 🧪 Tests: none
- 📁 Files: spec.md, research.md, data-model.md, contracts/sync.openapi.yaml, plan.md
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: The owner's rollback idea beats my "pause" rule; it removes the case entirely.

## Evaluation notes (flywheel)
