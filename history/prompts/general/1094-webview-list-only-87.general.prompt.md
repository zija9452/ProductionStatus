---
id: 1094
title: WebView list only 87
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "webview", "debug", "grammar"]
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

us me bs ek hi he 87 ka

## Response snapshot

English version ("There's only one in it, version 87."). Meaning: the kiosk engine is Android System WebView 87, separate from Chrome; updating Chrome didn't touch it. Fix: ManageEngine → App Repository → Managed Google Play → + Add Apps → Play Store App → search "Android System WebView" (Google LLC, com.google.android.webview) → Approve → Sync → Distribute to Production Tablets (silent) → on tablet Play Store → Android System WebView → Update → Developer options → WebView implementation pick new → restart → Resume Kiosk.
