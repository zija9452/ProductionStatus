---
id: 0265
title: Remove designer submit hint
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","designer","wording"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ActionBox.tsx
tests:
 - tsc, eslint
---

## Prompt

"Make main" picks the main picture: it shows first to the Incharge, Admin and the customer. Upload the new pictures; they upload when you press Submit. Articles with a new picture go on Submit; the others stay with you until you send them. ye text remove kr do designers k pas se

## Response snapshot

Removed that note from the designer's article-wise Upload & submit panel (ActionBox).

## Outcome

- ✅ Impact: less text for designers
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: none
