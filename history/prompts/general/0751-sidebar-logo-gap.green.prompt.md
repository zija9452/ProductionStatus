---
id: 0751
title: Sidebar logo gap
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["branding", "logo", "sidebar"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

great or logo and right text k beech gap kia he , km kro

## Response snapshot

The gap was the row's 8px (gap-2). Added -mr-1.5 on the sidebar logo only, so logo and name are 2px apart; the gap before ☰ stays 8px.

## Outcome

- ✅ Impact: logo sits close to the J&S name.
- 🧪 Tests: typecheck clean; not looked at in the browser.
- 📁 Files: src/components/ui/AppShell.tsx
- 🔁 Next prompts: if it still looks wide, the SVG has empty space inside its own box.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
