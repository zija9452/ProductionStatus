---
id: 1644
title: Portal lists search scale polish
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["portal","mobile","search","performance","ui"]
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

where is search bar in these 4 pics , could these pages handle 100000+ orders entries ?
(mid-turn) Make the ui professional ,as real world

## Response snapshot

Server side already scales: 50 rows per page, ordered by submitted_at with index (customer_id, submitted_at), more loaded on scroll. Added to the portal's Status/Orders/Mockups/Sample lists: a search box (server search by order #/name, 300 ms after typing, 50 at a time, "Searching…", "No match" state). Replaced the O(n²) part grouping with one Map pass. Cards restyled like a store's "My orders": number + "Placed <date>", status pill, name, category chips, progress bar with "Step x of n · <stage>", "Last update", chevron. Desktop keeps the table. Not checked in a browser.

## Outcome

- Impact: customers can find any order; long lists stay fast; professional mobile cards
- Tests: tsc PASS, eslint PASS, unit PASS
- Files: RequestTable.tsx
- Next prompts: detail pages on phones; deploy
- Reflection: offset paging gets slower very deep; fine for one customer's history

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
