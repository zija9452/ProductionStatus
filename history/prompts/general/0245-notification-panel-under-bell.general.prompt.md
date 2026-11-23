---
id: 0245
title: Notification panel under bell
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

itna uper nhi bola tha , notification k icon k thk niche se

## Response snapshot

Panel now opens right under the bell (top = bell bottom + 6px, right edge aligned with the bell) and runs to the screen bottom (height calc(100dvh - top - 8px)).

## Outcome

- Impact: UI only; owner browser check.
