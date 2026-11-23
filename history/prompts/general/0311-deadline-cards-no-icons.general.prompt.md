---
id: 0311
title: Deadline cards without icons
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-wizard","deadline","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit; eslint
---

## Prompt

icon remove kr do in pr se

## Response snapshot

Removed the 🕐 / 🔥 icons from the two Deadline cards (name + meaning + ✓ stay). The 🔥 Rush mark in the review step, staff list and detail is unchanged.

## Outcome

- ✅ Impact: plainer cards
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: whether to drop 🔥 elsewhere too
- 🧠 Reflection: small, scoped to the cards
