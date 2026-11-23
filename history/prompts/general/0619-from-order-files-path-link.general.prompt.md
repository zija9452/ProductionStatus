---
id: 0619
title: From order with files path link
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["add-on", "order-panel", "share-path", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - tsc --noEmit clean; eslint clean
---

## Prompt

last time file nhi , blke us order id bhi btao , or mockup se uper rkho ye link

## Response snapshot

- "From order" now sits above "From mockup": the earlier order's code, and for the Filing Incharge / designers a "· Files path" link that opens the folder path with Copy path.
- Removed the separate "Last time files" link at the bottom of the panel.

## Outcome

- ✅ Impact: order id and its files path in one place, near the top
- 🧪 Tests: typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: one field replaces two
