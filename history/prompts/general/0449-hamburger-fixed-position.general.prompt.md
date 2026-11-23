---
id: 0449
title: Hamburger fixed position
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["sidebar", "ui", "bugfix"]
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

mtlb ye icon q move krrha he jb ek hi psition pr krwa da he to ,? q?

## Response snapshot

Cause: closing the sidebar turned the top row into a centred column and changed the sidebar padding (12px → 8px), so ☰ moved toward the middle. Now closed keeps it left-aligned with 8px row padding, so ☰ stays 16px from the left in both states.

## Outcome

- ✅ Impact: ☰ doesn't jump when the sidebar opens/closes
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/ui/AppShell.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: should have checked the closed layout when moving ☰ left

## Evaluation notes (flywheel)

- Failure modes observed: previous change left the closed layout centring ☰
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
