---
id: 0419
title: Settings save disabled until change
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["portal", "settings", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/ProfileForm.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/components/portal (pass)
---

## Prompt

jb tk koi changes na hui to state disable rkho na

## Response snapshot

"Save changes" on Settings is disabled (tooltip "Nothing changed yet") until a field differs from the saved value (compared trimmed, on every input in the form); opening Edit, Cancel and a successful save reset it.

## Outcome

- ✅ Impact: no empty saves
- 🧪 Tests: tsc + eslint clean; browser check pending
- 📁 Files: src/components/portal/ProfileForm.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: typing a value back to the saved one turns Save off again

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
