---
id: 0554
title: List scrollbar above bottom strip
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","datatable","scroll"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

ye neeche horizonatal scroll bar kia fixed he ?? multiple order agye or hm ne scroll kia to ye neeche nhi ho rha na , fix hi he , aesa q ??

neeche se fix kr do na bottom or us k uper rkh do ise , oerfect aye ga phr , jese app sheet me hota h , tmhe pta he kesa hota he ?

nhi , likha na ho k kitne orders hen , qk hm 100 -100 kr k load krwaty hen na ,

## Response snapshot

Explained the bar stays at the bottom on purpose: rows scroll inside the list box (owner 2026-11-07). Planned a spreadsheet-like bottom strip with the bar on top of it; the owner said no count text (lists load 100 at a time). Change: the list box no longer runs into the page's bottom padding (removed the negative margin; height = screen − top − padding), so a plain strip stays at the bottom and the side scroll bar sits right above it. Applies to every list using DataTable.

## Outcome

- Impact: horizontal scroll bar sits above a plain bottom strip on all lists.
- Tests: tsc and eslint clean; no browser run.
- Files: src/components/ui/DataTable.tsx
- Next prompts: owner check on Orders and Shortfalls.
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
