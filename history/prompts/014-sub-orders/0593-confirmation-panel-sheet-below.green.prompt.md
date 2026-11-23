---
id: 0593
title: Confirmation panel sheet below
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "ui"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ConfirmationList.tsx
tests:
 - npx tsc --noEmit (pass); eslint (clean)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG order sheet neeche and text uper a jaye , or ye bahar wala full width ka border na ay

## Response snapshot

In the Confirmations side panel the talk (question and replies) now comes first and the order sheet pieces under it. Removed the full-width box (border and background) around the messages and the outer border of the pieces table; row lines stay.

## Outcome

- ✅ Impact: text first, sheet below, flat
- 🧪 Tests: typecheck, lint
- 📁 Files: ConfirmationList.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
