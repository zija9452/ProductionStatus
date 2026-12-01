---
id: 1198
title: Managed Google Play which button
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "managed-google-play"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1198-managed-google-play-which-button.general.prompt.md
tests:
 - none
---

## Prompt

[Image #1] (screenshot: ManageEngine MDM Plus → App Repository → Managed Google Play → Configure Android for Work, buttons "Google account" OR "Google Workspace account")

## Response snapshot

Click "Google account" (not Workspace; we have no Workspace). Sign in with company Gmail → choose "Sign up for Android Enterprise only" (not "Use a different email") → finish Google steps → back in console Domain Name + Admin account should show. Then continue: add MDM Self Service (+ Chrome optional), approve, Sync Apps — same as TABLET_KIOSK_SESSION_2026-11-30.md section 2 step 2–3.
