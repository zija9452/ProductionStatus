---
id: 0255
title: Select category select product labels
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["mockup-wizard","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
tests:
 - tsc, eslint
---

## Prompt

select category likha aye top pr bs , use select kr lo to select product likha aye , product select kr len

## Response snapshot

Picker: "Articles" title removed; only "Select category" label above the chips. After a category is tapped, "Select product" label above the product tiles. Hint notes under the tiles removed (top panel and pop-up).

## Outcome

- ✅ Impact: two plain labeled steps
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check; e2e category tap
- 🧠 Reflection: none
