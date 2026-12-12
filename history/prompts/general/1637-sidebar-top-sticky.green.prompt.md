---
id: 1637
title: Sidebar top part sticky
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sidebar","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - none
---

## Prompt

side bar me hamburger icon , logo , text name , super admin(or any login user) ye fixed nhi he , ye hi scroll up pr uper ja rhe hen

## Response snapshot

The sidebar is one scrolling column, so its top scrolled away. Wrapped the top row (☰, logo, name) and the user card in a sticky block (top-0, bg-sb, covers the 18px top padding) inside SideContent, so only the menu below scrolls; staff and customer, desktop sidebar and phone drawer (its ✕ raised above it). Not checked in a browser.

## Outcome

- Impact: sidebar header stays put while the menu scrolls
- Tests: tsc PASS, eslint PASS
- Files: AppShell.tsx
- Next prompts: deploy with the jfif fix
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
