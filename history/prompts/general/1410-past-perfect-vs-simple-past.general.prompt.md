---
id: 1410
title: Past perfect vs simple past
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["grammar", "english", "tenses"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

rakha tha" (had kept) → past perfect: We had set it to 10001. is ka use nhi ata mjhe , k is me did bhi to bn skta skta tha simple past?

## Response snapshot

Yes, simple past "We set it to 10001" is correct and more common. Past perfect (had + 3rd form) only when two past events and one happened earlier ("before MR-1 came, we had set..."). "did set" is emphatic only. Urdu "rakha tha" does not always mean past perfect. Examples, a rule of thumb, and English correction of the message.

## Outcome

- ✅ Impact: tense explained
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: earlier tip over-mapped "tha" to past perfect

## Evaluation notes (flywheel)

- Failure modes observed: previous tip implied "rakha tha" must be past perfect
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
