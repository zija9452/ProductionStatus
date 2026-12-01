---
id: 1084
title: Chrome 87 tablet or ManageEngine
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "chrome", "manageengine", "explainer", "grammar"]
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

ok , the tablet chrome default version is 87 or manage engine ?

## Response snapshot

Grammar fix. Answer: 87 comes from the tablet itself (Chrome preinstalled in Samsung firmware); factory reset removes later Play Store updates and returns to that built-in version. ManageEngine did not install or downgrade it, but on a managed tablet Play Store only updates apps approved in ManageEngine, so Chrome stays at 87 until we approve/distribute Chrome + Android System WebView. Once approved, they keep auto-updating.
