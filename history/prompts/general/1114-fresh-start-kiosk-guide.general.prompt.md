---
id: 1114
title: Fresh start kiosk guide
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "guide", "adb"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - TABLET_KIOSK_FRESH_START.md
tests:
 - none
---

## Prompt

ok , now tell me step by step complete guide , fresh start

## Response snapshot

Wrote TABLET_KIOSK_FRESH_START.md (English): Part A console (A1 account, A2 Managed Google Play, A3 group, A4 apps MDM Self Service + Chrome + Android System WebView with camera permission, A5 kiosk profile with all settings + associate via Groups ⋯, A6 QR template not Manual), Part B ADB enrol without reset (WebView ≥111 check, remove accounts/lock, USB debugging, kiosk-adb at D:\ProductionStatus\kiosk-adb\platform-tools, makedeviceowner.bat, scan QR in Self Service), Part C tests, Remember list. Summarised in chat. Noted kiosk-adb binaries are committed to git (follow-up). Fixed memory path for ADB kit.
