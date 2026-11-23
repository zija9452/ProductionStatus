---
id: 0555
title: Stop page scroll on lists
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
 - src/components/work/StageTabs.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

dekho , samjho , k page up down krrhi hun to scroll bar bhi ho rha he , jb k ise nhi hona chahiye he , ye bottom pr fix rhe , horizontal scroll bar ki bt krrhi hun

C:\Users\Administrator\Pictures\Capture.PNG , ye is ki bt krrhi hun , or short me plz

sb pages pr ho rha he

## Response snapshot

Cause: DataTable's outer grid kept a fixed least height (100dvh − 260px) even after the box was measured; on pages where the list starts lower, the grid got taller than the screen, so the whole page scrolled and the side bar moved with it. Fix: the least height applies only until measured. FitStack (stage queues, Inbox) now also stops above the bottom padding, so every list has the plain bottom strip with the bar on it.

## Outcome

- Impact: page no longer scrolls on lists; horizontal bar stays at the bottom.
- Tests: tsc and eslint clean; no browser run.
- Files: DataTable.tsx, StageTabs.tsx
- Next prompts: owner check on several pages.
- Reflection: none.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
