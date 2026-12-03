---
id: 1308
title: Features not on flyer
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "purchase", "verification"]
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

lekin pic me ye features to nhi likhe hen  video intercom / ONVIF, and door-lock mode.

## Response snapshot

Correct, the flyer doesn't list them; they come from ZKTeco's official SenseFace 2A page (video intercom, ONVIF, AC/TA push switch). Flyer only shows a summary for attendance buyers. Flyer's package list names "SenseFace 2A Machine", so same model, but dealer must confirm exact model and version (Standard/Entry) since features may differ by version. Door lock needs extra lock, wiring and setup; intercom needs indoor unit/NVR - not in package.

## Outcome

- ✅ Impact: source of features clarified
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer confirmation
- 🧠 Reflection: always say where a feature claim comes from
