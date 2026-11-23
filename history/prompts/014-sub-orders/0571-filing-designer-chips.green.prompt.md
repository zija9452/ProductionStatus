---
id: 0571
title: Filing designer list chips
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["chips", "designer", "lists"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

or filing designers k pas?

## Response snapshot

A designer's My tasks and Submitted pages have no kind in their filter, because either kind can come to them. ListFor now gets the user's department as `dept`, and WorkList uses `only = filter.type ?? dept`. A filing designer sees Mockups only when a mockup article was given to them. A mockup designer sees Orders and Test print only when they have orders. The test-print fix (not counted under Orders) applies to the designer too.

## Outcome

- ✅ Impact: filing designers have no empty Mockups chip; no double count
- 🧪 Tests: typecheck pass
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
