---
id: 0256
title: Select article label
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup-wizard","wording"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
tests:
 - none
---

## Prompt

product nam ki jga kia keyword use kr skty hen ?? ya ye thk h ?

ok

## Response snapshot

Recommended "Select article" (customer side already says Article 1 / Add another article). Owner said ok; label changed "Select product" → "Select article". Admin keeps "Products".

## Outcome

- ✅ Impact: one word for the customer
- 🧪 Tests: none (text only)
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: none
