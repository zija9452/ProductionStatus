---
id: 0618
title: Add-on From order line
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["add-on", "order-panel", "ui"]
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

acha addon me from mockup ata he , from order bhi aye na , k pta ho k last order ye tha , nhi ??

## Response snapshot

- Order panel: a "From order · OR-xxxx" line under "From mockup" on an add-on; the code no longer sits next to the Type tag there (no double).

## Outcome

- ✅ Impact: the earlier order of an add-on is clear at a glance
- 🧪 Tests: typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: Transfer/Cutting panels still show it next to Order type (their own field layout)
