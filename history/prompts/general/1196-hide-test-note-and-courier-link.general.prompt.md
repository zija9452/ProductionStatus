---
id: 1196
title: Hide test note and courier link
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TrackingBox.tsx
tests:
 - tsc --noEmit, eslint: pass
---

## Prompt

Test keys: sample data from the courier, not this box.
Open on courier website ↗ ye bhi show na ho

## Response snapshot

Removed the footer (test-keys note and Open on courier website link) from the tracking box. Test data badge in header kept (only with test keys).

## Outcome

- ✅ Impact: footer removed
- 🧪 Tests: tsc, eslint
- 📁 Files: TrackingBox.tsx
- 🔁 Next prompts: n/a
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
