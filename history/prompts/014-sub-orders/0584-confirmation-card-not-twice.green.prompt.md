---
id: 0584
title: Confirmation card not twice
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "chat", "bug"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StaffChat.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

chip pr on confirmation ki ye 11 kia he

C:\Users\Administrator\Pictures\Capture.PNG  , ye question double double q ?

## Response snapshot

Checked the DB: only 1 open confirmation (OR-1001-1, whole, with the Filing Incharge), so the chip count should be 1. Asked for a screenshot of the "11". The screenshot showed the question twice in the chat: once as the card and again as the "Confirmation asked" history row, which movesAsMessages also shows as a move. StaffChat now leaves the confirmation_* history kinds out of the chat moves; the history list keeps them.

## Outcome

- ✅ Impact: one card per step in the chat
- 🧪 Tests: typecheck
- 📁 Files: StaffChat.tsx
- 🔁 Next prompts: owner re-check; "11" screenshot if still seen
- 🧠 Reflection: the phase 2 live test checked DB rows, not the rendered chat; a browser check would have caught this
