---
id: 0508
title: Moved label in UI
stage: explainer
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","moved","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

moved likha aye ga mtlb ? ui pr ?? or moved to which shortfall nmb?

## Response snapshot

From ShortfallList.tsx: today S1 shows a grey "Moved" pill in Status and "Moved" in Now at (list and its panel); the
child's number (e.g. OR-1001-1-S2) appears only in S1's history ("Moved to OR-1001-1-S2"). Recommended showing
"Moved to OR-1001-1-S2" in Now at / panel, clickable to open S2. Asked to build; nothing built.
