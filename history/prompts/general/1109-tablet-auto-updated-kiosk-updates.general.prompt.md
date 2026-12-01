---
id: 1109
title: Tablet auto-updated; kiosk app updates
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "webview", "adb", "manageengine", "decision", "grammar"]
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

no , auto update ho gya he tablet to , jb hm kiosk me lgaty hen to wo auto update nhi krta kia ?? jitni bhi apps hoti hen ?

## Response snapshot

English version. Explained: under ManageEngine, Play only updates apps approved in Managed Google Play, on Google's schedule (charging + Wi-Fi + idle) or per App Update Policy; unapproved built-in apps (WebView) stay as they are — that's why it was stuck on 87 after the QR reset. New idea from the auto-update: enrol by ADB (plan section 6.2) which needs no reset, so the updated WebView/Chrome stay; step E already says Play → Update all before enrolling. Then kiosk should show the design with no code change. Steps: check WebView implementation version ≥111; delete retired SM-T510 entry in console; remove accounts + screen lock; USB debugging; makedeviceowner.bat; scan Production Tablets QR. Tailwind v3 test on 87 now not possible on this tablet; keep v3 as later option for old client phones. Asked for WebView version + go-ahead.
