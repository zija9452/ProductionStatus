---
id: 0281
title: Gallery shows full picture not cropped
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["gallery","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/Gallery.tsx
 - src/components/work/WorkList.tsx
tests:
 - none
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye pics cover q nhi a rhi he is me ?

## Response snapshot

Square tiles used object-cover, so mockup pictures were cropped. Changed to object-contain in the customer Gallery and staff Gallery so the whole picture shows (tile background fills the empty sides).

## Outcome

- ✅ Impact: full mockup pictures visible
- 🧪 Tests: none (CSS class change); owner browser check pending
- 📁 Files: 2 changed
- 🔁 Next prompts: if owner wanted the opposite (fill), revert
- 🧠 Reflection: "cover" was ambiguous; chose showing the full picture

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
