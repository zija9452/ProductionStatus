---
id: 1614
title: Sample customer files shown once
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","ui","bug"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
 - src/components/requests/CustomerRequests.tsx
tests:
 - none
---

## Prompt

Customer files · 3
Design 1 Reference pictures
Gemini_Generated_Image_11m0je11m0je11m0.jfif
Gemini_Generated_Image_wxqq62wxqq62wxqq.jfif
Gemini_Generated_Image_ttv5kbttv5kbttv5.jfif
Jersey only
Gemini_Generated_Image_11m0je11m0je11m0.jfif
Gemini_Generated_Image_wxqq62wxqq62wxqq.jfif
Gemini_Generated_Image_ttv5kbttv5kbttv5.jfif
Shorts only
Gemini_Generated_Image_11m0je11m0je11m0.jfif
Gemini_Generated_Image_wxqq62wxqq62wxqq.jfif
Gemini_Generated_Image_ttv5kbttv5kbttv5.jfif

 , then customer files me q double double agya he ? triple , ek customer , ek jersey , ek short

## Response snapshot

Cause: Customer files lists each article's own pictures ("<article> only"); on a sample those are Admin's picks copied from the reference pictures, so the same 3 showed 3 times. For samples only the reference pictures show there now (the picks stay on the article cards). Customer's "Your files" panel no longer lists the sample's article designs with "No files".

## Outcome

- Impact: pictures shown once
- Tests: tsc PASS, eslint PASS
- Files: WorkList.tsx, CustomerRequests.tsx
- Next prompts: Make sample order
- Reflection: copies of one stored file need one listing

## Evaluation notes (flywheel)

- Failure modes observed: duplicate listing of copied pictures
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
