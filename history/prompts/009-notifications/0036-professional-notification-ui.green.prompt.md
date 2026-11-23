---
id: 0036
title: Professional notification UI
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 009-notifications
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["notifications","ui"]
links:
  spec: specs/009-notifications/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/NotificationBell.tsx
 - src/app/(staff)/app/layout.tsx
 - src/app/globals.css
tests:
 - tsc, eslint clean; dev server compiles /app and /portal (redirect to login, 307)
---

## Prompt

ok , notiication ki ui adances kro , C:\Users\Administrator\Pictures\Capture.PNG , ye dekho , advanced professioonal and real world kro is ki ui kro

## Response snapshot

Redesigned the bell: round bell-icon trigger with red count badge (99+), ring + ping animation when a new one arrives (respects reduced motion); 400px panel with title, "N new" pill, Mark all as read, All/Unread tabs, sticky Today/Yesterday/Earlier groups, tone icons per type, bold unread title + short time, code chip + title (customer name for Admin), quoted 2-line snippet, unread dot, hover "mark as read" button, loading skeleton, empty states, Admin footer "Open Inbox", full-width panel on phones, Escape returns focus.

## Outcome

- Impact: bell looks like a real product notification center
- Tests: tsc/eslint only; visual check by user pending
- Files: listed above
- Next prompts: user visual feedback
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
