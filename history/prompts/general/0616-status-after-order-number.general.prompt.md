---
id: 0616
title: Status after order number
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui", "work-list", "admin-inbox", "orders"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - typecheck (tsc --noEmit) clean
---

## Prompt

admin acc k inbox me order nmb k bd status aye

hn sb jga hi

## Response snapshot

- ALL_ORDER_COLUMNS (Admin Inbox, Orders page, order detail panel) now has Status right after Order #, removed from after Order Name.

## Outcome

- ✅ Impact: Status visible next to the order number everywhere the all-orders columns show
- 🧪 Tests: typecheck
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: one shared column list, so one move changed all three places
