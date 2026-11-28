---
id: 1012
title: ZKTeco who is admin
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "explainer"]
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

admin kon h ?

## Response snapshot

The MB20 has one Super Admin: user ID 169, Mahrukh (no card). The menu (M/OK) opens with Mahrukh's finger or face, or her password. Suggested adding a second admin as a backup so the menu is not locked if she is away.

## Outcome

- ✅ Impact: owner knows who can open the device menu
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: set Comm Key with Mahrukh; Comm menu photo
- 🧠 Reflection: single admin is a lockout risk
