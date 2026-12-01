---
id: 1097
title: WebView not found, plan B Chrome
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "webview", "chrome", "manageengine", "plan-b", "grammar"]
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

nhi hekiosk me

## Response snapshot

English version ("It's not there in the kiosk either."). Interpreted as stable WebView not available. Proposed smallest Plan B: open the same web shortcut in Chrome (now updated) instead of MDM Secure Browser: Profiles → Production Kiosk → Modify → Kiosk → General Settings → edit J&S Production web shortcut → "Open web shortcut in" → Google Chrome (if offered) → Save → Publish → Associated Groups → Action → Upgrade; then add Web Content Filter allowlist so Chrome opens only our site. If Chrome option not present → Multi App mode (Chrome) + Web Content Filter. Asked user to confirm meaning and send screenshot of the "Open web shortcut in" dropdown.
