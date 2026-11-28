---
id: 1013
title: ZKTeco normal user to admin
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

ok , agr me admin ya normal user hun to amdin setting kese on krun jis me pas de skun , me samjhi nhi ye

## Response snapshot

The owner (ID 125) is a normal user, and a normal user cannot open the menu. Only Mahrukh (169, Super Admin) can. Way 1: Mahrukh opens M/OK with her finger, then User Mgt., All Users, 125, Edit, User Role, Super Admin, Save. After that the owner's own finger opens the menu and she can set the Comm Key. Way 2: Claude can make 125 a Super Admin from this PC over the network. That is a write to the device, so it waits for the owner's yes. Nothing was changed.

## Outcome

- ✅ Impact: explained who can open the menu and how to become admin
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner picks way 1 or 2
- 🧠 Reflection: way 2 itself shows why a Comm Key is needed
