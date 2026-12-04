---
id: 1358
title: Tense names are used have been used
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["grammar","tenses","passive"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1358-tense-names-are-used-have-been-used.general.prompt.md
tests:
 - none
---

## Prompt

are used , present simple, have used , present cont , have been used prent prefect cont ?

## Response snapshot

Corrected: "are used" = present simple passive (right). "have used" = present perfect active (not present continuous). "have been used" = present perfect passive (not perfect continuous). Gave table of active vs passive for present simple/continuous/perfect/perfect continuous with "use", and the trick: been + verb-ing = continuous, be/been + past participle = passive. Grammar fix of the question given.

## Outcome

- ✅ Impact: Tense confusion cleared; no code changes.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: none
- 🧠 Reflection: Table plus one rule keeps it simple.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
