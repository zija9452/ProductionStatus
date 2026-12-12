---
id: 1640
title: Sidebar icon gap fix
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sidebar","ui"]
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

C:\Users\Administrator\Pictures\Capture.PNG first icon k neeche distance itna zyda q ?

## Response snapshot

Icons-only sidebar: the sticky header's pb-3 added 12px to the sidebar's 16px gap (28px under ☰). Added -mb-3 so it still covers 12px below but the layout gap stays 16px, as before (open sidebar too). Not checked in a browser.

## Outcome

- Impact: spacing under ☰ back to 16px
- Tests: tsc PASS, eslint PASS
- Files: AppShell.tsx
- Next prompts: deploy
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: padding added to gap
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
