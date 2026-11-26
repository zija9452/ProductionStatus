---
id: 0793
title: Fabric use expand like lists
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "ui", "side-panel", "expand"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - tsc, eslint clean
---

## Prompt

expand ka icon sahi kam nhi krrha e , expand se to puray pr usi ki widt ati he , or phr again expand collapse kr do ye overview k jo a rhe hen neeche ye pta kia krrhe hen dekho app me kese hota he expand ka

## Response snapshot

Expand now follows the app's other lists (ShortfallList, ConfirmationList): when expanded, the order's panel takes the table's place at full width. While expanded, the paper bar and the fabric cards are hidden. Collapse brings the table back with the panel beside it. Previously the panel stayed squeezed beside the table, and the totals stayed on screen.

## Outcome

- ✅ Impact: expand / collapse consistent with the rest of the app.
- 🧪 Tests: tsc, eslint clean
- 📁 Files: FabricUse.tsx
- 🔁 Next prompts: browser look.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
