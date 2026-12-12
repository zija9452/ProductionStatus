---
id: 1606
title: Sample form remove optional
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","ui"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/SampleForm.tsx
tests:
 - none
---

## Prompt

Reference pictures (Optional)
Gemini_Generated_Image_11m0je11m0je11m0.jfif×
Gemini_Generated_Image_wxqq62wxqq62wxqq.jfif×
Gemini_Generated_Image_ttv5kbttv5kbttv5.jfif×
+
UploadNo file chosen
Pictures of what you want, a garment you like, logos… as many as you need.
What do you need? (Optional)

 , remove optional on both fields

## Response snapshot

Removed "(Optional)" from both labels in the sample form. The rule stays: a picture or some text is needed to send.

## Outcome

- Impact: label change only
- Tests: tsc PASS, eslint PASS
- Files: SampleForm.tsx
- Next prompts: part 2 Admin Approve / Ask / Decline
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
