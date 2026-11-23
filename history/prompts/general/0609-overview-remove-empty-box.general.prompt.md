---
id: 0609
title: Overview remove empty box
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["overview", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/(staff)/app/[[...page]]/page.tsx
tests:
 - tsc + eslint clean
---

## Prompt

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (32).png" n nothing to show yet ,yhn kia dikhana tha ??
(follow-up) hta do ye box

## Response snapshot

Explained "Nothing to show yet." is the generic empty box for pages without a list; Overview had nothing planned there. Removed it on Overview only (other pages keep their empty message). Offered later options: attention list (Rush / stuck orders) or today's activity.
