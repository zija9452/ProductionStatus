---
id: 1200
title: Camera permission step confirm
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "permissions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1200-camera-permission-step-confirm.general.prompt.md
tests:
 - none
---

## Prompt

---------------------------------------------------------------------
STEP 6. Camera permission (MDM Self Service only)
---------------------------------------------------------------------
App Repository -> ManageEngine MDM Self Service -> Permissions
-> Camera: Allow, Photos and Videos (or Storage): Allow -> Save.
Do this BEFORE any tablet is joined. Without it photo upload fails.

 ye step aese hi he ?

## Response snapshot

Yes, same as done on 2026-11-30 (session log step 6, FRESH_START line 41). Explained why (kiosk browser runs inside Self Service, so camera permission belongs to it), click path, that Permissions tab appears only after app is approved + synced, leave other permissions as is, and if a tablet is already joined it will get the change on next sync.
