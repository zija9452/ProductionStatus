---
id: 0792
title: Roll layout collapsed
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "printing-paper", "ui", "side-panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/PaperLayout.tsx
tests:
 - tsc, eslint clean
---

## Prompt

60" roll
64" roll
282 panels · 48.33 m link peeche ya kisi trha open krne pr hon ye by default closwed rhe

## Response snapshot

The side panel's roll layout (the 60"/64" roll chips, the panel count and metres, the picture) is now closed by default. A "Show the roll layout ▸" link opens it and "Hide the roll layout ▾" closes it. The layout is fetched from the server only when it is opened.

## Outcome

- ✅ Impact: lighter side panel; no layout fetch unless asked.
- 🧪 Tests: tsc, eslint clean
- 📁 Files: PaperLayout.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
