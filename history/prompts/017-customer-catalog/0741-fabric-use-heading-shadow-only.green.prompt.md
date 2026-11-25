---
id: 0741
title: Fabric use heading shadow only
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "ui", "heading"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

hn sirf shadow de do border or bg nhi

## Response snapshot

Removed the heading bar's border and grey background; it now has only a soft shadow (0 2px 8px rgba(35,31,32,.12)), padding kept.

## Outcome

- ✅ Impact: Fabric use heading bar with a shadow only.
- 🧪 Tests: typecheck clean; not looked at in the browser.
- 📁 Files: src/components/work/FabricUse.tsx
- 🔁 Next prompts: owner checks the look.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
