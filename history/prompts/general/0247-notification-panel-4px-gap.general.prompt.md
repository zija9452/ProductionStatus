---
id: 0247
title: Notification panel 4px gap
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

6px ka gap ko 4 px ka kro'

## Response snapshot

Gap under the bell 6px -> 4px.

## Outcome

- Impact: UI only.
