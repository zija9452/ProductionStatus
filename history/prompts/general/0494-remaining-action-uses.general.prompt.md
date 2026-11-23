---
id: 0494
title: Remaining .action uses explained
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["architecture", "history", "advice"]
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

ye .actions kia ? ye bhi hostoty hen ? ye bhi best practice me nhi ata he ?

## Response snapshot

Three kinds of `.action` left: (1) `args.action` / `p.data.action` / `a.action` = the button's command ("submit", "forward"), a typed union (OrderAction/MockupAction) checked by zod — not history, already best practice; (2) `h.action` shown on screen (history table, chat caption) = the human text, its real job — fine; (3) not yet best practice: the bell wording functions in lib/domain/notifications.ts (34 text checks) and shortfall_history (separate table, still text). Offered to convert both the same way.

## Outcome

- ✅ Impact: clear split of what is fine and what is left
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner says go for notifications + shortfall history
- 🧠 Reflection: none
