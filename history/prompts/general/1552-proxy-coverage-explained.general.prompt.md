---
id: 1552
title: Proxy coverage explained
stage: explainer
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security","proxy","explainer"]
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

mtlb total sb roles sb user acc pr lg gya he proxy ?

## Response snapshot

Yes: every staff account and role on every /app page (Super Admin, Admin, incharge, designer, checker, every stage, camera, shipment photos); customers are kept to /portal and staff out of it; logged-out visitors go to login. Not in the proxy by design: /api routes and Server Actions (each checks itself), login/sign-up pages (public). The page/action guards remain as the second lock.

## Outcome

- Impact: explanation only
- Tests: none
- Files: none
- Next prompts: none
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
