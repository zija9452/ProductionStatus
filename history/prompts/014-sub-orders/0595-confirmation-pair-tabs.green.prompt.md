---
id: 0595
title: Confirmation talks as tabs
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "ui", "tabs"]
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

abhi incharge ne k pas do hone chahiye hen na k hifza ne kia pucha or bd me is ko reply dia jaye ga or incharge ka alg ,mtlb chats form ki trha hi

## Response snapshot

The Confirmations side panel now shows the two-person talks as tabs, like the order's chat tabs. For the Incharge that is "Hifza | Admin"; for Admin, "Filing Incharge | Customer · …"; the designer has one. One talk shows at a time. The tab where the viewer has a step to do opens first and has a dot. The "Admin" tab is there for the Incharge even before anything was said, so they can Ask Admin.

## Outcome

- ✅ Impact: each pair's talk on its own tab
- 🧪 Tests: typecheck, lint
- 📁 Files: ConfirmationList.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
