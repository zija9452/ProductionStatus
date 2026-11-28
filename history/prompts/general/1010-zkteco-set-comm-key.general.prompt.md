---
id: 1010
title: ZKTeco set comm key
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "security", "explainer"]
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

kese passor

## Response snapshot

Steps on the MB20: M/OK (admin finger), Comm., PC Connection, Comm Key, enter a number of up to 6 digits, OK. Then put the same number in the other PC's ZKTeco software (edit the device, Comm Key / password), or its sync stops, and in COMM_KEY in zk_portal.py. Keep the number private and do not paste it in chat. The machine already has 1 super admin, so its menu is protected. To check: User Mgt shows the admin's role.

## Outcome

- ✅ Impact: owner can lock the device's network access
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: Comm menu photo for the push setting
- 🧠 Reflection: changing the key breaks the other PC's sync until updated
