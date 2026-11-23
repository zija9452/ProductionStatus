---
id: 0585
title: History not shown correction
stage: explainer
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "history", "correction"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

to history to nhi dikhaty na hm ab , ye to pehle decide ho h gya tha na

## Response snapshot

Corrected my last reply: the staff panel has no history list (checked WorkList; r.history only feeds chat moves, dates and bells). The confirmation_* rows stay in the database for the bells and the record and are not shown anywhere as a list. In the chat the cards are the visible record. No code change.

## Outcome

- ✅ Impact: wording corrected; nothing to change
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: phase 3
- 🧠 Reflection: say what the UI really shows, not a generic "history list"
