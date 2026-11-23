---
id: 0251
title: Size charts arrows and smaller box
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["size-chart","mockup-wizard","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/SizeCharts.tsx
 - src/components/requests/MockupWizard.tsx
tests:
 - npx vitest run (322 passed), tsc, eslint
---

## Prompt

size charts bhi 1 se zyada hon to <> yun do jese pattern me diye hen

ye box ko thora small kro lekin <> ye in ka size yhi rhe

## Response snapshot

SizeCharts shows one chart at a time when more than one, with ‹ › arrows on the box edges (same style/size as the mockup arrows) and "1 / n". Resets to first on style change (key={neck}). Chart picture box fixed and smaller: h-56 (phone) / h-64 (tablet up), was up to max-h-96; arrows stay size-7. Applies everywhere SizeCharts is used (wizard, portal products, product cards).

## Outcome

- ✅ Impact: multiple size charts browsable like mockup pictures
- 🧪 Tests: 322 passed
- 📁 Files: 2
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: assumed "ye box" = size chart picture box
