---
id: 0530
title: Scrollbar stays bottom on load
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","scroll","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StageTabs.tsx
 - src/components/ui/DataTable.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

loading pr neeche wala horizontal scroll bar neeche nhi he kia ? load pr br br uper  ajata he

## Response snapshot

FitStack (list + shortfalls box) had no height until measured, so its horizontal bar sat right under the content
and jumped down. It now starts at about screen height (as DataTable does), keeps pad in state (no server/browser
mismatch), and both FitStack and DataTable re-measure with a ResizeObserver on the page body when content above
changes after load (chips, boxes), not only on window resize.
