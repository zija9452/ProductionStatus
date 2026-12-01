---
id: 1077
title: WebView app not found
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

there is no app of this name

## Response snapshot

Grammar fix ("There is no app with this name."). Explained: on Android 9, WebView can be provided by Chrome, and fully-managed enrollment hides many system apps. Way to see it: Settings → About tablet → Software information → tap Build number 7 times → Developer options → WebView implementation (shows name + version). Also check whether Chrome appears in apps list. Send the version shown.
