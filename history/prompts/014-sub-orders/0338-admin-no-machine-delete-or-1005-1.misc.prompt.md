---
id: 0338
title: Admin no machine, delete OR-1005-1
stage: misc
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["machine","permissions","data","delete","submit-layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ActionBox.tsx
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/work-actions.ts
 - src/lib/db/schema/request.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

submit button brabr me hi sed to k
or admin nhi kr skta machine change , hamesha designer dekhe ga ye
\again is ka test data delete kro , dubra bnaun gi
hnn

## Response snapshot

Submit button in one row with the Machine/Send to boxes (bottoms aligned). Machine: only the Checker can change it
(server + UI), not Admin. Listed OR-1005-1 (rgrt, MR-1003, 1 sheet, 5 history, no files); after the yes deleted it.
