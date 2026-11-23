---
id: 0356
title: Restore TP Rev 1 photos
stage: misc
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data","restore","test-print","cloudinary"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - none
---

## Prompt

Revision / TP Rev 2 pura likha aye test print
or mene kaha tha k revision likhe ayen tyransfer and cutting pas bhi , ye nhi hua kia ? kahn kia he ?
C:\Users\Administrator\Pictures\Capture.PNG revsion 1 ki pic kahn gyii ?

## Response snapshot

"TP Rev" → "Test print Rev" in the Revision rows and the Rev column. Revision for Transfer/Cutting already there
(WorkList.tsx 149/167/216); the order was at Printing. TP Rev 1 photos: listed the order's Cloudinary folder
(read-only Admin API), found the 5 photos uploaded 10:55Z, re-inserted their request_file rows (tp_photo, rev 1,
first one main, uploaded by Camera, original times).
