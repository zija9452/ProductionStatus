---
id: 0019
title: Fix extra space below page
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 011-product-patterns
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["bugfix","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/DataTable.tsx
 - src/components/requests/chat.tsx
tests:
 - none (user to check in browser)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye neeche q space a rha he itna ??

## Response snapshot

Empty area below the page: hidden file inputs (sr-only = position:absolute) inside the scrolling detail panel had no positioned ancestor, so they were placed against the page and stretched the page height to where they sit inside the long panel content. Fix: `relative` on the DetailPanel scroll body (DataTable.tsx:89) and on the chat attach button label (chat.tsx:147).

## Outcome

- Impact: page height follows content again
- Tests: none run
- Files: DataTable.tsx, chat.tsx
- Next prompts: run mockup-workflow e2e
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
