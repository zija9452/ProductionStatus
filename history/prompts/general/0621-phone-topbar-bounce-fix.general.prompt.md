---
id: 0621
title: Phone top bar bounce fix
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["mobile", "navbar", "css"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/globals.css
tests:
 - none (manual check on phone)
---

## Prompt

ok , mbl pr responsive me ye top navbar uper neech scroliing krne se move q ho rhi he ? fix nhi he , reason , mtlb fix to he lekin blkl thora sa move kr jati he

## Response snapshot

Reason: the phone top bar (AppShell header) is `position: sticky`, not fixed. At the top/bottom of the page the
browser's overscroll bounce (iOS rubber band, Android stretch) moves the whole page, header included. Fix: on
phones (max-width 820px) `html, body { overscroll-behavior-y: none; }` in globals.css. Tradeoff: Android Chrome
pull-to-refresh is off on phones.

## Outcome

- ✅ Impact: top bar no longer shifts when the page bounces
- 🧪 Tests: none; needs a check on a real phone
- 📁 Files: src/app/globals.css
- 🔁 Next prompts: if it still moves, switch the header to position: fixed with a spacer
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): fixed header if bounce fix is not enough
