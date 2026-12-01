---
id: 1122
title: Chrome needed without reset
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk", "manageengine", "chrome", "webview", "adb"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1122-chrome-needed-without-reset.general.prompt.md
tests:
 - none
---

## Prompt

chrome nhi add kr rhi , hm reset nhi kren e apna tablet , to is ki need nhi na ?

## Response snapshot

Mostly right: without reset (ADB route 6.2) the tablet keeps its updated Chrome/WebView, and the kiosk opens our site in MDM Secure Browser (uses Android System WebView), not Chrome, so Chrome is not strictly needed. Still recommended adding it (2 minutes) because after enrollment the Play Store becomes the company's managed one and an unapproved app may stop getting updates, and Raasta B (if photo upload fails) uses Chrome. Android System WebView must NOT be skipped. Also: check Chrome version 111+ on the tablet before ADB. Grammar fix given.

## Outcome

- ✅ Impact: guidance only.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: A5 kiosk profile.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
