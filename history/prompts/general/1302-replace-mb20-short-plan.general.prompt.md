---
id: 1302
title: Replace MB20 short plan
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "mb20", "senseface-2a", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/DUAL-SETUP-SenseFace2A.md
tests:
 - none
---

## Prompt

mb20 remove kr den e , us ki jga yerkhen ge , ab short plan

## Response snapshot

Short plan for replacing MB20 with SenseFace 2A: dealer confirm -> buy -> I build /iclock -> before swap back up MB20 punches and users -> install 2A at same spot, reuse IP 192.168.1.81, same user IDs, re-enrol faces (and fingerprints unless dealer confirms transfer) -> local setup (4370 + Comm Key) -> cloud setup (jnsproduction.vercel.app, 443, HTTPS on, TA push) -> 5-step test -> relay fallback. Added "Replacing the MB20" section to plan file.

## Outcome

- ✅ Impact: replacement steps added
- 🧪 Tests: none
- 📁 Files: ZKPortal/DUAL-SETUP-SenseFace2A.md
- 🔁 Next prompts: build /iclock
- 🧠 Reflection: template transfer between models not verified
