---
id: 0529
title: Test print chip excludes approved
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","chips","counts"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
tests:
 - npx vitest run (599 passed)
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

yes

## Response snapshot

Office lists' "Test print" chip now counts and lists only test prints still running (testPrint not in none/approved):
server count and filter in queries.ts (notInArray), browser filter in WorkList via inTestPrint. Production queues
unchanged (already only 'printing').
