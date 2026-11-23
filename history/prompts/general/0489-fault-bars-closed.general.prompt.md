---
id: 0489
title: Shortfall bars closed by default
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfalls", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FaultBars.tsx
tests:
 - npx eslint (pass)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , by default ye close ayen

## Response snapshot

Admin's Shortfalls page: "Mistakes by department" and "By person" boxes now start closed (▸); a click on the heading opens them.

## Outcome

- ✅ Impact: list visible without scrolling past the bars
- 🧪 Tests: eslint clean
- 📁 Files: src/components/work/FaultBars.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none
