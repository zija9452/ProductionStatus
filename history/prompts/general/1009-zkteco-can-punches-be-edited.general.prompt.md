---
id: 1009
title: ZKTeco can punches be edited
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "security", "explainer"]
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

btw , koi is trha punch ka data edit kr skta he na ?

## Response snapshot

A single punch cannot be edited on the machine, but anyone on the office network can connect to port 4370 (no comm key): clear all punches, change the machine clock (later punches get a wrong time), and add, change or delete users and fingers. The other PC's software can add or change punches in its own records only. Protection: set a Comm Key on the machine, protect the admin menu, and keep raw punches in the app as received, never edited. Corrections are separate entries with who and when. Compare the punch time with the time it arrived to catch clock changes.

## Outcome

- ✅ Impact: explained tamper risks and safeguards
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: Comm menu photo; comm key decision
- 🧠 Reflection: push in real time makes a later wipe harmless
