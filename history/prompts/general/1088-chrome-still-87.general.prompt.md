---
id: 1088
title: Chrome still 87
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "chrome", "manageengine", "debug", "grammar"]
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

87 hi he ,

## Response snapshot

English version ("It's still 87."). Steps: wait ~15 min after distribute; console → device → Actions → Scan Now; check device Apps tab status for Chrome (Installed / Yet to install / Failed + reason); on tablet (kiosk paused) Play Store → search Chrome → Update (Play Store/Play services may update first). Noted Android 9 max Chrome is 138 (Chrome 139+ needs Android 10), still above 111. Asked for screenshot of device Apps tab.
