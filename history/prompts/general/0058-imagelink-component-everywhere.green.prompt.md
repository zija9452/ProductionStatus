---
id: 0058
title: ImageLink component everywhere
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["ui","images","viewer","component"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/ImageViewer.tsx
 - src/components/requests/parts.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/CustomerActions.tsx
 - src/components/ui/DocPreview.tsx
 - src/components/ui/SidePattern.tsx
tests:
 - tsc, eslint clean; vitest pass
---

## Prompt

isi trha submittedby me , me bhi aesa hi kro wo new tab pr le kr ja rha he
(mid-turn) hncomponent bna lo na

## Response snapshot

Added a reusable `ImageLink` component (ImageViewer.tsx): images open in the on-page viewer, other files in a new tab. Used for the mockup gallery (Submitted by me / request panel), the customer's approval gallery, DocPreview (size charts, docs) and LabelledPattern; FileTile now uses ImageLink too, so the logic lives in one place. No image opens a new tab any more (remaining new-tab links: Admin "Open current file" and Terms links).

## Outcome

- Impact: consistent image preview with zoom and download across the app
- Tests: unit pass
- Files: listed above
- Next prompts: browser check, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
