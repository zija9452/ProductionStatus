---
id: 0224
title: Missing test print changes fixed
stage: misc
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","chat","data-fix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (data only)
tests:
 - none
---

## Prompt

changes nhi ayi hen abhi tk ?? kahn gy ? chats me nhi hen

## Response snapshot

- Cause: OR-1001-1's customer asked for changes at 11:52 UTC, before the new chat message code. The note ("colors are not same .'i want bright red color") was only on the history row; the chat got the system line.
- Data fix (update, nothing deleted): that system message became the customer's message "Test print · Rev 1 · changes:\n…", a reply to the "Test print sent to customer" move.
- New change requests already go to the chat this way.

## Outcome

- ✅ Impact: the changes now show in the customer and Admin chats, and in Admin's Assign pop-up.
- 🧪 Tests: none (data).
- 📁 Files: none.
- 🔁 Next prompts: Admin assigns the changes to the designer; browser check.
- 🧠 Reflection: changes made before a code change need a one-off data fix.
