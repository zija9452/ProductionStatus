---
id: 0748
title: Hide prev next on filters panel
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

<> ye bhi na ayen filter me top pr

## Response snapshot

DetailPanel got `browse` (default true); with browse={false} the ‹ › buttons are not drawn. The Fabric use Filters panel passes browse={false}, so its top bar has only ✕. Other panels keep ‹ › (disabled at the list's ends).

## Outcome

- ✅ Impact: Filters panel top bar shows only Close.
- 🧪 Tests: typecheck and lint clean.
- 📁 Files: src/components/ui/DataTable.tsx, src/components/work/FabricUse.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
