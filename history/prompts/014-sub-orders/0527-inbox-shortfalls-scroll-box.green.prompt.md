---
id: 0527
title: Inbox shortfalls scroll box
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","shortfall","inbox","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StageTabs.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx vitest run (599 passed)
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , ye thk kr do ui , or sb jga chips aesi hi ho gyi hen na ?

## Response snapshot

Screenshot showed the Incharge Inbox's request table and Shortfalls table running past the page edge (fit tables had
no scroll box). Extracted the stage queues' box into FitStack (StageTabs.tsx): one box to the screen bottom, one
scroll bar, as wide as the widest table; StageTabs and WorkList (list + Shortfalls) both use it. Chips: every
FilterChips list (Inbox/queues, Admin lists, Shortfalls, After approval, order wizard, action box) has the new style;
the form choice buttons (shortfall form, print run) are a different component and unchanged.
