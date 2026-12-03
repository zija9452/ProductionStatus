---
id: 1283
title: Explain door event simply
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "push", "explainer"]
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

door event? i didn't understand yet

## Response snapshot

Re-explained with a guard analogy: AC mode = gatekeeper whose job is the door (open it, write "door opened for Ali"); TA mode = register clerk who writes "Ali came 9:02, left 5:30" for salary/late reports. Same face scan, different report. Our app reads the register (TA). Factory has no electric door lock, so AC mode is useless; ask dealer for TA push.

## Outcome

- ✅ Impact: simpler explanation of AC vs TA
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: avoid jargon like "event"; use people analogies
