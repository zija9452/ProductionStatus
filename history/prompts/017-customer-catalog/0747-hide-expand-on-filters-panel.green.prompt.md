---
id: 0747
title: Hide expand on filters panel
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "filters", "ui", "detail-panel"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
 - src/components/work/FabricUse.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

filter panel me jo expend ka icon he jisse expand ho jati he side panel , wo work nhi krta kia ?

## Response snapshot

Right, it did nothing: the Filters panel passed full={false} and a no-op onToggleFull. DetailPanel's onToggleFull is now optional and the Expand button shows only when it is given; the Fabric use Filters panel no longer passes it, so the button is gone there. Other panels unchanged.

## Outcome

- ✅ Impact: no dead Expand button on the Filters panel.
- 🧪 Tests: typecheck clean.
- 📁 Files: src/components/ui/DataTable.tsx, src/components/work/FabricUse.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
