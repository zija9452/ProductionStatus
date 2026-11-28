---
id: 0953
title: Remove of it shortfalls column
stage: green
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: 018-lock-order-sizes
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - tsc, eslint
---

## Prompt

Of it shortfalls     ye col na aye frontend me

## Response snapshot

Removed the "Of it shortfalls" column from the Consumed table in Fabric use. The Fabric column still includes redone shortfalls' kg, and each shortfall still shows one by one in the order's side panel. tsc and lint clean.

## Outcome

- ✅ Impact: Column hidden
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
