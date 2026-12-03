---
id: 1282
title: Meaning of AC push TA push
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "push", "explainer"]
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

Page says "AC push, can convert to TA push" kia mtlb

## Response snapshot

Explained: push = machine sends data to server by itself. AC = Access Control (door lock events, for ZKBio CVAccess); TA = Time & Attendance (in/out punches, for ZKBioTime and our push listener). SenseFace 2A ships in AC push mode and can be switched to TA push. We need TA push. Analogy: same phone, change language setting. Advised asking dealer to set TA push and server address to ours at install, and confirm it in writing.

## Outcome

- ✅ Impact: user understands which mode to request
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer confirmation
- 🧠 Reflection: exact switch method (menu vs firmware) not confirmed; told user to ask dealer
