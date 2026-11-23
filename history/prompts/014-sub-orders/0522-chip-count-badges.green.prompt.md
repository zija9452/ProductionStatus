---
id: 0522
title: Chip count badges
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","chips","counts","shortfall"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/ListControls.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/StageTabs.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

ye jo uper numbering ki counting a rhi he , jese shortfall 1 , to ye counting enhance kro , is ki ui , k dekh kr pta chle k hn itne hen

## Response snapshot

FilterChips count is now a round badge: dark (ink) when > 0, faint grey at 0, inverted on the selected chip; options
may set `alert`, which makes a count above 0 red. Shortfall chips (Incharge Inbox, stage queues/Completed) use alert.
Applies to every FilterChips in the app (~20 places).
