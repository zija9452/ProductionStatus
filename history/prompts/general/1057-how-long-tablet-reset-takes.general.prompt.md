---
id: 1057
title: How long tablet reset takes
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["explainer", "kiosk", "tablets", "reset", "grammar"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

how much time it will takes for resetting?

## Response snapshot

Grammar fix ("How much time will it take to reset?" / "How long will the reset take?"). Reset usually 5-10 min (up to ~15); screen may go black or show Android robot/progress, don't press buttons. Then QR setup + downloads 5-10 min. Total about 20-30 min. Wait if longer than 20 min on one screen, then send screenshot.
