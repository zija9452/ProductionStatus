---
id: 1636
title: Samples offline first 50
stage: explainer
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["offline","samples"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

Note: Admin's Samples list isn't a work page. A sample's pictures are saved offline only when it's in Admin's Inbox or a team's list. to ye 50 nhi hon gi start ki ? jese all orders hoty hen start k 50 ?

## Response snapshot

Yes: warmAllLists saves every menu page's first 50 rows and their details, so Samples works like All Orders (first 50 open offline, with text, sheet, history). Pictures are kept only for work pages (Inbox, My tasks, queues, To check) plus open shortfalls/confirmations, so neither All Orders nor Samples first-50 keep pictures unless the order is also on a work page. Offered to add Samples' first 50 pictures (400 cap).

## Outcome

- Impact: explanation only
- Tests: none
- Files: none
- Next prompts: maybe pictures for Samples first 50; deploy jfif fix
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
