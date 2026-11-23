---
id: 0205
title: Incharge assigns from top button
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["assign","chat","ui"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/QuickForward.tsx
 - src/lib/domain/channels.ts
 - tests/unit/channels.test.ts
tests:
 - npx vitest run (309 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

iis trha incharge designer ko assign kre ga uper tab ho , msgs se assign na ho , bs msgs sent hon

## Response snapshot

- The Incharge now gets the same "→ Assign" button at the top of the panel. The pop-up has a designer list, Admin's instructions to forward (✕ to leave out), and a note.
- The chat's Assign button and its designer dropdown are gone for the Incharge, so the chat only sends messages.
- This covers orders and whole mockups. Article-wise mockups are still assigned on the article cards.

## Outcome

- ✅ Impact: every hand-over is from the top button; chats are messages only.
- 🧪 Tests: 309 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: owner checks in the browser.
- 🧠 Reflection: reused the Admin pop-up with an Incharge mode instead of adding a new dialog.
