---
id: 0746
title: Order number boxes
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "filters", "ui"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - npx tsc --noEmit (clean)
 - npx eslint src/components/work/FabricUse.tsx (no errors)
---

## Prompt

Order numbers
e.g. 1691, 1700
Separate them with a comma or a space. In Consumed they are found at any date. , is trha ui nhi , alg hi box ho new ya more ya add ka , us pr click kren to us me ke or de sken

## Response snapshot

The Order # filter is now one box per order number (`CodeBoxes`): "+ Add order #" or Enter adds a box, ✕ removes one (shown when there are two or more); spaces and commas can't be typed in a box. The help text is gone. The search still receives "1691, 1700"; Clear empties the boxes.

## Outcome

- ✅ Impact: several order numbers entered one per box.
- 🧪 Tests: typecheck and lint clean; not looked at in the browser.
- 📁 Files: src/components/work/FabricUse.tsx
- 🔁 Next prompts: owner checks the filter.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
