---
id: 0230
title: Type tag New Order
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","wording"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - none (label only)
---

## Prompt

type me New Order likha aye , Or addon ki jga addon , or mockup ki jgamocup , or test print thk he already us ki coi dition

## Response snapshot

- The staff Type tag for a new order now reads "New Order"; it used to read "Order".
- Add-on, Mockup and the TEST PRINT tag are unchanged.

## Outcome

- ✅ Impact: new orders and add-ons are told apart at a glance.
- 🧪 Tests: none (label only).
- 📁 Files: WorkList.tsx.
- 🔁 Next prompts: browser check.
- 🧠 Reflection: the tags stay uppercase, like the other tags.
