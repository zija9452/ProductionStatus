---
id: 0562
title: Shortfall create button left, chips below
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall", "ui", "toolbar"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShortfallList.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

shortfall page pr create shortfall ka buton left pr do , all mergeg open wale chips is k neeche dp

## Response snapshot

Admin Shortfalls toolbar: row 1 = "+ Create shortfall" left, search right; row 2 = Open / Merged / All chips. Lists without create keep the old one-row toolbar.

## Outcome

- ✅ Impact: layout change only
- 🧪 Tests: typecheck pass
- 📁 Files: ShortfallList.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
