---
id: 0258
title: Picker stays until style, padding fix
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup-wizard","ui","validation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
tests:
 - npx vitest run (322 passed), tsc, eslint
---

## Prompt

cateory select kr k article select kren to wo hide na ho ,

select category k uper bht pdding he , bottom me bhi itni nhi he , kitni kitni he ?

## Response snapshot

Style no longer auto-picked (only when the product has one style). Top picker stays until a card has a chosen style, then hides ("+ Add another article" pop-up after). A card without a style blocks Next/Submit with "<card>: choose a style." on the card (wizard-side check, after team name / add article). Padding: panel had 16px + an empty anchor span adding a 12px gap on top (28px top vs 16px bottom); anchor moved to a wrapper div, now 16px both.

## Outcome

- ✅ Impact: picker hides only after style; even padding
- 🧪 Tests: 322 passed
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: style check kept in the wizard, domain/tests untouched
