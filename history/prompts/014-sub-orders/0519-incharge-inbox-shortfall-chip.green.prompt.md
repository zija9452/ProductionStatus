---
id: 0519
title: Incharge Inbox shortfall chip
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","filing-incharge","inbox","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/components/work/StageTabs.tsx
 - src/components/ui/DataTable.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/lib/domain/nav.ts
 - tests/unit/nav.test.ts
tests:
 - npx vitest run (599 passed)
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

nhi chip hi de do , or jis trha printing or sb me thak agr ib me koi req he , to usse ek or cols ki jga chor kr neeche heading cols a jayen shortfall k ,or agr empty he to 2 cols ki rows ki jga chor kr shortfall ajaye , isi trha baki dept me bhi ho , or ye alg se tab hta do

## Response snapshot

Filing Incharge Inbox: "Shortfall" chip in its chips (shows only the shortfall list); on All, open design shortfalls
under the list with a Shortfalls heading. Gap rule (also on stage queues via StageTabs): one row's height (44px) after
a list with rows; an empty list's empty row is two rows tall (88px, DataTable fit) then the heading. Sidebar
"Shortfalls" item for the Incharge removed; nav test updated. Shared ListHead/shortfallGap in StageTabs.
