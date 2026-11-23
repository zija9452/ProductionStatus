---
id: 0352
title: Camera account, OR-1006-1 to Cutting
stage: misc
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["camera","account","data","test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dev-users.ts
 - src/app/(staff)/app/work-actions.ts
tests:
 - none
---

## Prompt

cutting me ye likha aye k send to designing
again cuttong me do req'
account bnaya nhi he camera ka ?
tm bna do or req wapis cutting me de do

## Response snapshot

Cutting's test print button label back to "Complete · send to Designing". OR-1006-1 moved back to Cutting twice
(after-cutting history rows removed). Created only the camera user (username camera, password shown once); added
camera to the dev users list in scripts/seed-dev-users.ts.
