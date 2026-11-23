---
id: 0360
title: Production queue tabs
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing","transfer","cutting","tabs","shortfalls","test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StageTabs.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/lib/requests/queries.ts
 - src/lib/domain/nav.ts
 - src/components/work/WorkList.tsx
 - tests/unit/nav.test.ts
tests:
 - npx vitest run tests/unit
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

Earlier test prints (1) , instead of this write test print revision (n)
prnting  , transfer cutting me uper tabs bna do , all , shortfall , test print , all me sb a ajyen ge jese k addon , new order , shortfall , test print sample , or tabs baki apne rhen ge
(mid-turn) or shortfall ka alg se side bar me tab remove kr do , or notification short fall and test print pr ayen /
(mid-turn) mtlb counting k itne pending hen

## Response snapshot

Staff label "Test print revisions (n)". Printing/Transfer/Cutting queue: StageTabs All / Shortfall / Test print with
pending counts (All = orders + open shortfalls; Test print = testPrint printing). Their sidebar "Shortfalls" item
removed (shortfall details still read via the "shortfalls" filter). New ListFilter.testPrintOnly. Nav test updated.
