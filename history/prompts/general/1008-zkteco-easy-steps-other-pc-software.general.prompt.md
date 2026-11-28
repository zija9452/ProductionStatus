---
id: 1008
title: ZKTeco easy steps, other PC software
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "explainer"]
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

short or easy kr k btao step by step kia klrna he mjh e? qk sioftware s me nhi kisi or pc me he is ka , or software host hota he ? k wo req bhej ske ?

## Response snapshot

The ZKTeco software on the other PC is desktop software, not hosted. It pulls punches over the office network into that PC and only works while that PC is on, so it cannot send to the app. Nothing on that PC is needed: the setting is on the machine itself. Owner steps: (1) at the machine press M/OK, (2) Comm., (3) look for Cloud Server Setting / ADMS, (4) send a photo, change nothing. Then Claude gives the exact values to fill in and builds the app side.

## Outcome

- ✅ Impact: simplified steps; clarified the other PC's software is not a route
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: photo of the Comm. menu
- 🧠 Reflection: keep the owner's part to a single action
