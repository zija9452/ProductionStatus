---
id: 1082
title: Clients with old Chrome
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["browser-support", "tailwind", "customer-portal", "explainer", "grammar"]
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

but the clients who have no updated chrome , what should the do ??

## Response snapshot

Grammar fix. Explained: the app has a customer portal ((portal) route group), so clients on old browsers would see an unstyled page. Who is affected: Chrome auto-updates, so most clients are fine; affected = very old phones that can't update (Android 6 or older; iPhones stuck below iOS 16.4, e.g. iPhone 6s/7) or Chrome never updated. Options: A) do nothing; B) small change: detect old browser and show a clear "please update Chrome / use another device" message (recommended now); C) make CSS work on old browsers (downgrade to Tailwind 3 or extra CSS processing) — big, risky. Asked user to choose; no code changed.
