---
id: 0567
title: No count on All chip
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui", "chips", "counts"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StageTabs.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

all ki chip pr counting na aye

(follow-up while working) ya ani chahiye he ?

## Response snapshot

Removed the count badge from the "All" chip (StageTabs, WorkList) and the "All orders" chip; the other chips (Rush, Shortfall …) keep theirs. Advice: better without, because All is only the sum of the other chips, and the side menu already shows the page total.

## Outcome

- ✅ Impact: All / All orders chips show no badge
- 🧪 Tests: typecheck pass
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
