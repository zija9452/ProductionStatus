---
id: 0305
title: Order wizard sticky Continue bar
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-wizard","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit; eslint (browser check by owner pending)
---

## Prompt

bna do

## Response snapshot

The wizard's button row is now a sticky bottom bar (border-top, page background, z-20) on every step: Cancel/Back left, "N selected" (step 2) + Continue / Submit order right. Removed the duplicate "N selected" next to the search.

## Outcome

- ✅ Impact: Continue always visible, no scrolling past 30 tiles
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: same bar in the mockup wizard if wanted
- 🧠 Reflection: one footer for all steps, no second Continue
