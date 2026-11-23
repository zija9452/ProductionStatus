---
id: 0257
title: Steps and category chips round again
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","rounding"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/parts.tsx
 - src/components/requests/MockupWizard.tsx
tests:
 - none (class only)
---

## Prompt

1 Designs & categories 2 Review  ye bhi round me the na tab ?

or categories bhi ?

pehle jese kr do in ko

## Response snapshot

Yes, both were rounded-full pills before the 2026-11-06 no-rounding rule. Added `keep-round` to the Stepper steps (mockup + order wizard) and the category chips in the mockup article picker, so they are round again; rest of the app stays square.

## Outcome

- ✅ Impact: steps and category chips round as before
- 🧪 Tests: none
- 📁 Files: 2
- 🔁 Next prompts: none
- 🧠 Reflection: none
