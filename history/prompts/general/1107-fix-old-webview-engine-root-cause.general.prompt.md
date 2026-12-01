---
id: 1107
title: Fix old WebView engine root cause
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "webview", "tailwind", "browser-support", "decision", "grammar"]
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

is ka kch kro k engine q purana a rha tha , me kia kr un is k liye

## Response snapshot

English version. Root cause: reset returns tablet to built-in 2020 engine (87), and ManageEngine-managed Play Store only updates approved apps; stable WebView wasn't findable. Fixes: (1) on tablet side, now that it's normal: Play Store → Android System WebView + Chrome → Update, Developer options → WebView implementation newest; also Software update to Android 11 — but any reset brings 87 back. (2) Permanent fix on our side: move site from Tailwind v4 to v3 (~1 day + page checks) so it works even on engine 87 and on old client phones, like European Sports. Recommended (2) as the real fix; asked for go-ahead before changing code. ADR suggestion.
