---
id: 0254
title: Category first then products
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

or is ki i bhi thk kro , k pehle category select kren , tb us k product nazar ayen

pehle select category kre

## Response snapshot

ProductPicker starts with no category chosen; until one is tapped only "Choose a category to see its products." shows. Applies to the top panel and the "+ Add another article" pop-up (fresh each open). Without any categories, products show directly. Shorter notes.

## Outcome

- ✅ Impact: category → products order enforced
- 🧪 Tests: tsc + eslint clean; e2e that taps tiles directly may need a category tap first
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: even with one category the customer taps it (as asked)
