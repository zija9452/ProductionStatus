---
id: 1643
title: Portal lists as mobile cards
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["portal","mobile","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/RequestTable.tsx
tests:
 - none
---

## Prompt

order status , order , mockup , sample , is pr data ho to ui professional kro , mbl or tablets k liye , desktop k liye better he , mbl pr blkl user friendly nhi he , how customer will use this

## Response snapshot

The customer portal's Status / Orders / Mockups / Sample lists were one wide table (sideways scroll on phones). RequestTable now renders, below 1100px, a card per request: number + status pill, title (Old design / Sample tags), categories, progress bar (Status tab), "Updated <date>" and "Open ›"; the whole card is the link. 1100px and up keeps the table. Row logic computed once for both; load-more sentinel moved out of the table. Not checked in a browser.

## Outcome

- Impact: portal lists usable on phones and tablets
- Tests: tsc PASS, eslint PASS
- Files: RequestTable.tsx
- Next prompts: detail pages on phones; browser check at phone widths
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
