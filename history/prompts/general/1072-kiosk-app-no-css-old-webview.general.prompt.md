---
id: 1072
title: Kiosk app no CSS old WebView
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "tablets", "webview", "tailwind", "debug", "grammar"]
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

yes , in tablet my app is shpwn , but the website css are not shown why ?

## Response snapshot

Grammar fix. Diagnosis: project uses Tailwind v4 (package.json "tailwindcss": "^4", @layer in globals.css), which needs Chrome/WebView 111+; a factory-reset Android 9 SM-T510 ships an old WebView, so the styles are ignored (page shows plain text). Fix: in ManageEngine, Device Mgmt → App Repository → Add App → Managed Google Play → approve Android System WebView and Google Chrome → distribute to Production Tablets (silent) → restart tablet. Alternative: update tablet OS to Android 11. Recorded both today's lessons in TABLET_KIOSK_PLAN.md and memory.
