---
id: 0490
title: History admin only, closed
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["history", "ui", "permissions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/components/work/ShortfallList.tsx
 - src/app/(staff)/app/shortfall-actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

side bar me history bhi close ayen by default , sb me , or history sirf admin ko show ho or kisi ko nhi

## Response snapshot

Request/order side panel: the History section shows only for Admin and starts closed. Shortfall side panel: History closed at first, and the server now sends shortfall history only to Admin (was: everyone but production stages). Other roles see no History at all.

## Outcome

- ✅ Impact: history is Admin's only, folded by default
- 🧪 Tests: tsc + eslint clean
- 📁 Files: see list
- 🔁 Next prompts: none
- 🧠 Reflection: request history still loads for other roles (dates/TP rounds use it); only the section is hidden
