---
id: 0252
title: Add another article plain tiles
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup-wizard","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
tests:
 - tsc, eslint
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , jb add another article pr click krun to ye already select hua na aye na , isse confusion ho rhi he, is ki ui friendly kia ho skti he ?

## Response snapshot

ProductPicker gets `another` prop, used in the "+ Add another article" pop-up: no green/✓ on tiles or category chips; every tile plain with "+"; an already-added article shows small muted "Added (×n) · tap to add again". Note text changed for the pop-up. First-step picker unchanged.

## Outcome

- ✅ Impact: pop-up no longer looks pre-selected
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: kept a small hint so duplicates are still a conscious choice
