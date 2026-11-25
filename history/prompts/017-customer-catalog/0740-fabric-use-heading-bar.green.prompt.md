---
id: 0740
title: Fabric use heading bar
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "ui", "heading", "filters"]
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

C:\Users\Administrator\Pictures\Capture.PNG is me ek heading ki trha kr do jese nav hoti he fabric use or ye jo side me estimate or consumed hen , ui same rhe , bs border lga do ya bg kr do grey , or all filter k jo he ise bhi right side kr do chips k brabr me or sirf icon dena filter ka

## Response snapshot

The "Fabric use" row is now a heading bar: grey (`bg-sunken`) with a border and padding. Estimate / Consumed switch unchanged on the right; the "All filters" button moved beside it as an icon only (aria-label / title "All filters"), with a small count badge when filters are in use. The separate toolbar row was removed.

## Outcome

- ✅ Impact: one heading bar with the switch and filter icon on the right.
- 🧪 Tests: typecheck and lint clean; not looked at in the browser.
- 📁 Files: src/components/work/FabricUse.tsx
- 🔁 Next prompts: owner checks the look.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
