---
id: 0558
title: Shortfalls 50 at a time from server
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","paging","performance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/lists.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/work/ShortfallList.tsx
 - src/components/ui/DataTable.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - temp Playwright check in installed Chrome: Admin Shortfalls Open/Merged/All, search, Production → Printing, no console errors
---

## Prompt

acha ise choro ye btao k ek wakt me kitne order ib me or every dept me or shortfall ek wakt me kitni load hoti he ? max ?

or in sb admin order ko incharge ko de do , me khud check kr leti hun

hn server se hi 50-50 ati hen na order ki req ?? isi trha shortfall ki bhi kr do

perfect he , dummy data 200 orders ka delete kr do

hn kr do shortfall server se 50-50 hi ayen jese order , or ib bhi ??

## Response snapshot

Orders load 50 per server request (LIST_PAGE / SCROLL_PAGE = 50); shortfalls loaded whole. Forwarded the 200 TEST orders to the Filing Incharge as Admin's forward does (at incharge, started, full order, deadline 2026-11-25, "Forwarded" history), then on request deleted them (200, OR-1004-3 … OR-1203-3). Shortfall paging: `listShortfallPage` (50, search and Open/Merged/All on the server, totals and open count), `shortfallOfList` (side panel by code), `moreShortfalls` action, new list keys "shortfalls-done" (Completed) and "shortfalls@<stage>" (Admin's stage page); ShortfallList loads more on scroll, search/chips ask the server, a moved child not loaded is searched for. DataTable: fitted lists watch the end on screen so pages do not all load at once.

## Outcome

- Impact: shortfall lists (Admin, stages, Completed, Inbox/My tasks) come 50 at a time.
- Tests: tsc, eslint clean; Chrome check passed with 5 shortfalls (more than 50 not tried).
- Files: listed above
- Next prompts: try with more than 50 shortfalls.
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, Chrome PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
