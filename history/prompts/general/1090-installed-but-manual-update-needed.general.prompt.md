---
id: 1090
title: Installed but manual update needed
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
 - TABLET_KIOSK_PLAN.md
tests:
 - none
---

## Prompt

installed ho gyi thi , lekin tablet se hi update krni pr rhi he , q ?? hm ne updated nhi dia tha ?

## Response snapshot

English version given. Explained: Chrome was already on the tablet (built in), so distribute = "make sure it's installed" → marked Installed immediately without updating. Updates follow Google Play auto-update rules (charging + Wi-Fi + idle, can take hours/a day). For future: manual Play Store update after enrol, or set up App Update Policy (Device Mgmt → Apps → App Update Policy) for Production Tablets. Added note in TABLET_KIOSK_PLAN.md 4.2b. Asked to confirm Chrome version and app design now.
