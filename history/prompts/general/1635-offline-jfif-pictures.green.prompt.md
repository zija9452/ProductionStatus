---
id: 1635
title: Offline keeps jfif pictures
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["offline","pictures","bug"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/offline/picture-urls.ts
 - tests/unit/picture-urls.test.ts
tests:
 - tests/unit/picture-urls.test.ts
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG  , is me ?? ye ? pics kitni saved ho rhi he ??
(mid-turn) kahn tk , kis kon si pics saved hoti he offline ?

## Response snapshot

SR-00001's pictures are .jfif (12 in DB); the offline picture rule only matched png/jpg/jpeg/webp/gif/svg, so they were skipped. Added jfif, avif, bmp to both patterns + a test. Explained what is kept: Cloudinary pictures of orders on work pages (Inbox, My tasks, queue, To check) plus open shortfalls/confirmations; max 400, each up to 15 MB; PDFs/print files stay links; others show "No internet connection" placeholder. Live only after deploy.

## Outcome

- Impact: .jfif/.avif/.bmp pictures kept offline after next deploy
- Tests: tsc PASS, lint PASS, unit 937 PASS
- Files: picture-urls.ts, its test
- Next prompts: deploy
- Reflection: match by mime/type, not only file ending, would be sturdier

## Evaluation notes (flywheel)

- Failure modes observed: extension allowlist missed jfif
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
