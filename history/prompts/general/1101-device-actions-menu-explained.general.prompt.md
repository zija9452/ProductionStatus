---
id: 1101
title: Device actions menu explained
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "console", "explainer"]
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

"C:\Users\Administrator\Pictures\Screenshots\Screenshot (82).png"

## Response snapshot

Screenshot: Inventory → device SM-T510 (Galaxy Tab A, Fully managed) → Actions menu. Explained: no "remove kiosk" in this menu. Resume Kiosk = lock again (don't press if you want it off). Deprovision (Wipe) = full removal + erases tablet (Way 3). Avoid Clear App Data / Reset Passcode. To remove kiosk but keep tablet (Way 2): Device Mgmt → Profiles → Production Kiosk → Associated Groups → Production Tablets → Action → Disassociate. Good sign: tablet is Fully managed in ManageEngine.
