---
id: 1638
title: Sidebar sticky gap fix
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sidebar","ui","bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - none
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , fix it properly

## Response snapshot

Screenshot: "Confirmations" showed above the sticky sidebar header. Sticky top-0 in a scroll box with 18px top padding sticks 18px down, leaving a gap the menu shows through. Changed to sticky -top-[18px] (with -mt-[18px] pt-[18px]) so it sits on the very top edge; pb-3 for a little space under the user card. Not checked in a browser.

## Outcome

- Impact: no menu item visible above the fixed header
- Tests: tsc PASS, eslint PASS
- Files: AppShell.tsx
- Next prompts: deploy
- Reflection: sticky offsets count from inside the scroll container's padding

## Evaluation notes (flywheel)

- Failure modes observed: sticky gap from container padding
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
