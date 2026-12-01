---
id: 1202
title: Center key values, fix pieces
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "ui", "bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TrackingBox.tsx
 - src/lib/tracking/index.ts
tests:
 - trackingPage(SH-DUMMY-T1): pieces 6
 - tsc, eslint: pass
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye jo key val pair hen , in ko page k center m ekro uper wale box k center me

gap dodesktop pr gap zyada kro center ka 2 key val k center me

## Response snapshot

Key-value list now centered under the status box (mx-auto w-fit). Fixed Pieces showing 0: the subquery used a bare "id" that bound to shipment_item.id; now "shipment"."id". Verified 6. On desktop (md+) the gap between label and value columns is wider (gap-x-16).

## Outcome

- ✅ Impact: centered details, correct pieces
- 🧪 Tests: query check, tsc, eslint
- 📁 Files: see list
- 🔁 Next prompts: n/a
- 🧠 Reflection: drizzle column in raw sql renders unqualified

## Evaluation notes (flywheel)

- Failure modes observed: unqualified column in subquery
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
