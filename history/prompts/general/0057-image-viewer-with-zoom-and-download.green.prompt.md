---
id: 0057
title: Image viewer with zoom and download
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["ui","images","viewer","download"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/ImageViewer.tsx
 - src/components/requests/parts.tsx
 - src/components/requests/chat.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/components/requests/ProductCards.tsx
 - src/components/work/ActionBox.tsx
 - src/components/work/WorkList.tsx
 - tests/e2e/mockup-workflow.spec.ts
tests:
 - tsc, eslint clean; vitest pass; Cloudinary CORS header checked (Access-Control-Allow-Origin: *)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG aese show ho rhi he na
wo direclty new tab me open ho rha he , european sports me mene kia kia tha product ki image preview me dekho ja kr
(mid-turn) or download ka icon bhi de dena ab , k jisse wo image download kr sken

## Response snapshot

Ported the EuropeanSports ImageZoomViewer as src/components/ui/ImageViewer.tsx (project tokens, portal, body scroll lock, click outside to close) with zoom buttons, wheel, drag, double-click fit, keys, and a Download button (fetch → blob → save with the file name; falls back to a new tab). FileTile's `href` now opens images in the viewer and other files in a new tab; every place that wrapped tiles in a new-tab link uses it. e2e expectations changed from link to button for image files.

## Outcome

- Impact: images preview on the page with zoom and download everywhere (staff, customer, chat, uploads)
- Tests: unit pass
- Files: listed above
- Next prompts: browser check, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
