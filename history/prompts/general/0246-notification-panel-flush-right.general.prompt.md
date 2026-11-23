---
id: 0246
title: Notification panel flush right
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","notifications"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/components/ui/NotificationBell.tsx
tests:
  - tsc
---

## Prompt

right side se gap na ho

## Response snapshot

Panel right edge set to 0 (flush with the screen edge), still opening under the bell.

## Outcome

- Impact: UI only.
