---
id: 1647
title: Portal list UX improvements
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["portal","mobile","ux","samples"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/RequestTable.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
tests:
 - none
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , ux is not good , make it more better ,

## Response snapshot

From the phone screenshot of Sample request: SR-00001 showed twice (design + its sample order parts). Cards now group by groupCode ?? code, so a sample's design and its order parts are one card; status/progress from its order parts when there are any. "Sample" tag hidden on the Sample list. "Last update" only when its day differs from "Placed". "+ New" button moved into the same sticky row as the search on phones (compact "+ New"); on tablets/computers a right-aligned full-label button above the list (search in top bar); page.tsx passes `action` instead of its own row. Not checked in a browser.

## Outcome

- Impact: no duplicate sample cards; first card higher on the screen
- Tests: tsc PASS, eslint PASS, unit 937 PASS
- Files: RequestTable.tsx, page.tsx
- Next prompts: phone heading row; browser check; deploy
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: same code for design and order group
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
