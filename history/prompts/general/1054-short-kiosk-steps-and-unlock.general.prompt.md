---
id: 1054
title: Short kiosk steps and unlock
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

i do not unedrstand the whole process , plz tell me in short and step by step , and how will i unlock the tablet after lock ? and gimme mdm link to check group

## Response snapshot

Grammar fix. Short 5-step version: check group link at https://mdm.manageengine.com (Groups & Devices → Groups → Production Tablets; Profiles → Production Kiosk → Associated Groups (1)); factory reset from Settings; 6 taps on Welcome + Wi-Fi + scan Production Tablets QR; log in as camera; test photo upload. Unlock (from plan section 9): Home button 4 times → Pause Kiosk password; relock via console device → Actions → Resume Kiosk; forgot password → Device Access Recovery Key → Generate Now; remove kiosk fully via Disassociate or Remove Device.
