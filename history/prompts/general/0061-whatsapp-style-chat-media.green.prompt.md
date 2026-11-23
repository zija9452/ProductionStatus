---
id: 0061
title: WhatsApp style chat media
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["chat","images","ui","viewer"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/chat.tsx
 - src/components/ui/ImageViewer.tsx
tests:
 - tsc, eslint clean; vitest 230 passed
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG wtsp ki trha kro ui , jo pehle edge case btaya tha tm ne zyada pics ka wo bhi krp
(mid-turn) MR_1000 mtlb ? m stands for mockup , and r stands for ?

## Response snapshot

Chat media now WhatsApp style: one picture large (260px), 2–4 as a 2×2 album (3 = one wide + two), more than 4 show 4 with "+N"; click opens the viewer on that picture with ← / → (buttons and keys) and "n / N" counter, download of the current one. Non-image files are document rows (type badge, name, size; print files from the office folder say so). Answered: MR = Mockup Request, OR = Order Request (formatCode in src/lib/domain/request.ts).

## Outcome

- Impact: chat pictures look and behave like WhatsApp
- Tests: unit pass
- Files: listed above
- Next prompts: browser check, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
