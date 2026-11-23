---
id: 0336
title: Machine field safer edit
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order","machine","panel","printing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Test prints · 1 ye na nazar aye printing ko
start me admin k pas q a rha he machine ka option , or itni easily kese edit kr skta he koi

## Response snapshot

Test prints history hidden for Printing. Machine row shows only once the designer chose a machine; it is plain text
with a "Change" link for Checker/Admin, which opens the dropdown with Save (disabled until changed) and Cancel.
