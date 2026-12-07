---
id: 1398
title: Remove select all of mockup buttons
stage: general
date: 2026-12-07
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["order-wizard","search","select-all"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/requests/OrderWizard.tsx (pass)
---

## Prompt

jerse
✓ Select all of MR-1145 · gbfgbfb
✓ Select all of MR-1144 · big kid mockup

 ye ana thk he k kia kia tick hue hen ?? qk bht saray ho gye to ? 1000+ orders to ?

(follow-up while working) nhi ye aye hi nhi ,

## Response snapshot

Explained: these are "Select all of MR-…" buttons (not ticked items), already capped at 6. Problem found: a product search ("jersey") showed them for every mockup with a jersey, and pressing one picks that mockup's other articles too. First limited them to team / MR searches; the user then said they should not show at all, so the buttons, foundMockups and selectAll were removed. Articles are ticked one by one on their tiles.

## Outcome

- ✅ Impact: No "Select all of MR-…" buttons under the search.
- 🧪 Tests: tsc + eslint pass.
- 📁 Files: 1 changed.
- 🔁 Next prompts: none.
- 🧠 Reflection: A bulk action should follow what the search was for.
