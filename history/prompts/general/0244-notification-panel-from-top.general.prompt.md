---
id: 0244
title: Notification panel from top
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

open box ko up kro , uper se itna gap q he

## Response snapshot

Staff bell (heading row) panel was absolute under the bell, so it started low. Now fixed 8px from the screen top, to the left of the bell, full height (100dvh-16px); phones unchanged under the top bar.

## Outcome

- Impact: UI only; owner browser check.
