---
id: 0243
title: Notification panel full height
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

notification open box ui thori uper kro , qk hm ne button uper kr dia tha , or full height do

## Response snapshot

Sidebar bell panel now opens 8px from the top of the screen and fills the screen height (100dvh-16px); top-bar/narrow screens also full height below the bar.

## Outcome

- Impact: UI only; owner browser check.
