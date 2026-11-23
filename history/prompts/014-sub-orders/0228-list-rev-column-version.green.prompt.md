---
id: 0228
title: List Rev column shows version
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["revisions","lists","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit, eslint (clean)
 - SQL checked on Neon (OR-1001-1 → revs [1,2,3,4], asked [2])
---

## Prompt

Rev    Backs    Shortfalls    Last update
OR-1001-1
1 of 4 · OR-1001
Order
Test print
kjnjnb jhhjh bhj    ss sports
Now with Printing
Incharge message    Jersey    Hifza    4

 printing me cols me rev 4 a rha he , jb k 2.2 chl rha he na , ye update nhi hota ?

## Response snapshot

- The list's Rev column showed the raw upload count (r.rev = 4).
- The list rows now carry `printRevs` and `askedRevs` (two SQL subqueries). The Rev column and the "Ready for review · TP Rev …" reason use printVersion, so OR-1001-1 shows 2.2.
- The SQL was checked on Neon.

## Outcome

- ✅ Impact: every list shows the same version as the panel.
- 🧪 Tests: typecheck and lint clean.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; commit.
- 🧠 Reflection: OR-1001-1 is revs 1, 1.1, 2.1, 2.2.
