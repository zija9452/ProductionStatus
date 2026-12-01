---
id: 1099
title: How will app run in kiosk
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "chrome", "webview", "plan-b", "grammar"]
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

lekin nhi ho rha he na , kisok me nhi chl rhi he , kese chle gi ?

## Response snapshot

English version. Explained simply: kiosk browser (MDM Secure Browser) uses old WebView 87 which can't be updated here; Chrome is updated and works. So two working roads: Road 1 (today, 15 min): make the kiosk open our link in Chrome — Profiles → Production Kiosk → Modify → Kiosk → General Settings → J&S Production shortcut → "Open web shortcut in" → Google Chrome → Save → Publish → Upgrade; then Web Content Filter. Needs screenshot of the dropdown to confirm Chrome option exists. Road 2 (~1 day, sure): switch site to Tailwind v3 so even WebView 87 shows the design (European Sports proves it). Asked user to send dropdown screenshot.
