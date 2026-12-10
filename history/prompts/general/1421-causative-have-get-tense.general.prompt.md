---
id: 1421
title: Causative have get tense question
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["english", "grammar"]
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

│          Urdu           │                       English                       │
├─────────────────────────┼─────────────────────────────────────────────────────┤
│ maine changes karwai    │ I had some changes made. / I got some changes done. │
├─────────────────────────┼─────────────────────────────────────────────────────┤
│ maine code saaf karwaya │ I had the code cleaned up.                          │
├─────────────────────────┼─────────────────────────────────────────────────────┤
│ main ye kaam karwaunga  │ I'll get this done. / I'll have this done.

 tense kia hue ye ?

## Response

Explained that these are not a separate tense but the causative form (have/get + object + 3rd form); the tense comes from have/get: had/got = simple past, will have/will get = simple future, have/get = simple present, am having/getting = present continuous. Gave a table and how to build it.

## Outcome

- ✅ Impact: grammar question answered
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: none
