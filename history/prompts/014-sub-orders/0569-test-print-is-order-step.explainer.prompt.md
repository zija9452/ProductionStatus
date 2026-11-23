---
id: 0569
title: Test print is an order step
stage: explainer
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print", "order-flow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

agr ek piece test print he to wo order nhi hua na

## Response snapshot

Explained that in the app (spec 012, order-flow testPrint stages none → needed → printing → ready → customer → approved) a test print is the first step inside an order, not a separate order: the designer gives a one-size file, Printing makes one piece, Camera sends photos, Admin forwards them to the customer, and after approval the full order runs under the same OR number (test print runs are flagged testPrint). Advised keeping it this way. Asked whether the owner means a customer who only wants a sample piece with no order yet, which would be a separate decision.

## Outcome

- ✅ Impact: explained only, nothing changed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner says whether a sample-only case is needed
- 🧠 Reflection: none
