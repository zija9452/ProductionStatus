---
id: 0446
title: Hide logo on closed sidebar
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["sidebar", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

jns ka logo remove kr do jb sde bar closed ho to

## Response snapshot

The J&S logo in the sidebar's top row now hides with the brand text when the sidebar is closed (icons-only, both the chosen compact mode and the narrow-screen rail); open sidebar unchanged; phone top bar logo unchanged. Staff and customer portal share it.

## Outcome

- ✅ Impact: closed sidebar shows only ☰ on top
- 🧪 Tests: tsc + eslint clean
- 📁 Files: src/components/ui/AppShell.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
