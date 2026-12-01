---
id: 1063
title: Home screen instead of kiosk
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "tablets", "enroll", "debug", "grammar"]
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

a home screen come

## Response snapshot

Grammar fix ("A home screen has come up." / "A home screen appeared."). Normal Samsung home screen means kiosk not applied yet. Wait 5 min with Wi-Fi on. Then check console: Enrollment → Devices → tablet status Managed (not Staged), group Production Tablets, Profiles tab shows Production Kiosk (Succeeded/Yet to apply); Actions → Scan Now. If Staged: assign user. If not in group: add to Production Tablets. If profile not associated: Groups → Production Tablets → ⋯ → Associate Profile. Asked for screenshots of tablet and device page.
