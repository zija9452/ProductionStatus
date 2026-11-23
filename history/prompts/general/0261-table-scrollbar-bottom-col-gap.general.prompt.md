---
id: 0261
title: Table scrollbar bottom, column gap
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","data-table"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
tests:
 - npx vitest run, tsc, eslint
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye scroll bar sb se neeche aye na , itni uper q a rha he ? or cols me gap do , width brhao

## Response snapshot

Cause: the list box height was a guess (100dvh - 260px), so it ended above the screen bottom and its sideways scroll bar showed mid-screen. Now the box measures its top and runs to the screen bottom (minus the page padding 22px / 8px on phones), re-measured on resize. Column cells padding px-3 → px-5 (more gap, wider columns) on every DataTable list.

## Outcome

- ✅ Impact: scroll bar at the bottom; roomier columns everywhere
- 🧪 Tests: unit pass; tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: measured height, not a guessed offset
