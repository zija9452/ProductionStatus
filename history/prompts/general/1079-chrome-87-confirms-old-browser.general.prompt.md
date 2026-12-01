---
id: 1079
title: Chrome 87 confirms old browser
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "webview", "chrome", "debug", "grammar"]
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

version 87.0.4280.141

## Response snapshot

Grammar fix ("The version is 87.0.4280.141."). Confirmed: Chrome 87 (2020) < 111 needed by Next.js 16 / Tailwind v4. Fix: ManageEngine Device Mgmt → App Repository → Add App → Android → Managed Google Play → approve Google Chrome + Android System WebView → distribute to Production Tablets (silent). Or Play Store on tablet → update. Verify new version 111+ (expect ~140s), restart, Resume Kiosk. Same step needed on every reset tablet.
