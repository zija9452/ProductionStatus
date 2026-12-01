---
id: 1078
title: App fails in old Chrome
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

in chrome my app is not running while the other app are running smoothly , why ?

## Response snapshot

Grammar fix. Explained: our app is built with Next.js 16 + Tailwind v4, which need Chrome 111+; other sites are built to support old browsers. Tablet's reset Chrome is old → our app fails in both kiosk and Chrome — this confirms the old-browser cause. Check: Chrome → ⋮ → Settings → About Chrome. Fix: approve Google Chrome + Android System WebView in ManageEngine App Repository (Managed Google Play), distribute to Production Tablets; or update from Play Store on tablet after approval. Then restart and resume kiosk.
