---
id: 0568
title: Panel head button fixed right
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui", "detail-panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye assign to ka button right side se ho start , phr agr jga team nam nhi ata to aese .. a jaye , lekin buitton to fix rhe , tem name chota bara ki waja se ye move krta rhe ga na

## Response snapshot

DetailPanel head: the title takes the free space (flex-1, cut with "…", full name on hover); the titleExtra button ("Assign To..." and the others) sits fixed on the right, just before ‹ › ⤢ ✕. Applies to every side panel.

## Outcome

- ✅ Impact: head button no longer moves with the team name length
- 🧪 Tests: typecheck pass
- 📁 Files: DataTable.tsx
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
