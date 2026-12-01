---
id: 1111
title: ManageEngine account still showing
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "account", "debug", "grammar"]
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

step bt step detail me btao , or delete nhi ho rha he , pta nhi q ? delte kr di acc or organizatio lekin still a rhi he

## Response snapshot

English version. Likely reasons it still shows: old login session/cache in browser, deletion is queued (takes hours/days), or only the login account was closed but the MDM organisation is separate. Detailed steps: 1) log out, close all ManageEngine tabs, open Incognito, go to mdm.manageengine.com and try to log in; 2) if console still opens, check Admin page for org deletion status; 3) wait 24-48 h; 4) Support ticket text provided; 5) alternative: create the fresh account with a different email (no need to wait). Asked for screenshots of where it was deleted and what still shows.
