---
id: 1055
title: Wi-Fi after reset and six taps
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["explainer", "kiosk", "manageengine", "tablets", "grammar"]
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

ok when we reset the tablet so wifi pass will reset too ? and before 6 tap on home screen after reset shoud i enter the wifi pass?

## Response snapshot

Grammar fix. Yes, factory reset erases saved Wi-Fi. Do NOT enter Wi-Fi first: tap 6 times on the very first Welcome screen (not a home screen; none exists after reset), then the setup asks for Wi-Fi (QR template skips Wi-Fi), enter PTCL FF-5G password, then scan QR. If you pass the Welcome screen by mistake, the 6 taps no longer work; reset again from Settings.
