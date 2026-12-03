---
id: 1246
title: Accept and notify designer case
stage: explainer
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "confirmation", "notifications", "explainer"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

hn to us k pas req a jayen gi na bs , k jese offline tha designer us ne req agy brha di , lekin ek confirmation or ayi thi customer pas se , lekin req us ne agy brha di , to bs notificatio me dikha den ge k ye aya tha , or req tobrh gyi na agy , bs khatam

## Response snapshot

Agreed: accept + notify is the default, and it already matches the code. A pieces confirmation holds only the asked pieces (the order moves on without them, and they merge back when answered). A whole-order confirmation blocks Submit, and the tablet knows because the designer asked it, so it is blocked offline too. So the answer arriving later is just shown in the bell; nothing is refused. Refusals stay only for the few cases where accepting would make wrong goods. Gave a grammar fix.

## Outcome

- ✅ Impact: Confirmed; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: /sp.tasks.
- 🧠 Reflection: The owner's intuition matched the existing confirmation design.

## Evaluation notes (flywheel)
