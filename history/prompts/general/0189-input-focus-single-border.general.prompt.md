---
id: 0189
title: Input focus single border
stage: general
date: 2026-11-05
surface: agent
model: claude-opus-5-5
feature: none
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","css","focus"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - src/app/globals.css
tests:
  - Tailwind compile of globals.css (rule emitted correctly)
---

## Prompt

ye is complete project me jahn bhi input he , whn s input ko select krne pr double borders q a rhe hen fix it

## Response snapshot

Cause: the global `:focus-visible { outline-2 outline-offset-2 outline-accent }` (globals.css) draws a ring 2px outside each field's own border, so the two together look like a double border. Fix: for text inputs, textarea and select (not checkbox, radio, range or file) on focus, the border turns accent and a 1px outline is drawn on top of the border (offset -1px), giving one coloured border. Keyboard focus stays visible. Buttons and checkboxes keep the existing ring.

## Outcome

- ✅ Impact: one clean border on focus across the whole app
- 🧪 Tests: compiled the CSS with Tailwind; the rule is emitted
- 📁 Files: globals.css
- 🔁 Next prompts: owner checks in the browser
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
