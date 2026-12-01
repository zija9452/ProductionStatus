---
id: 1191
title: Dummy orders for tracking test
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "fedex", "test-data"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dummy-tracking.mts
tests:
 - seed run: OR-9401-1..OR-9403-1 with SH-DUMMY-T1..T3
 - refreshTracking on them: sandbox answers for T1/T2 (unsaved), T3 none; 0 rows saved
---

## Prompt

koi aesa order jo me test kr skun or status a jaye ?

## Response snapshot

Added 3 dummy orders (same customer as OR-1691-1, FABRIC TESTING): OR-9401-1 / OR-9402-1 with Fedex shipments (sandbox shows Delivered or Delayed with "(test)"), OR-9403-1 with DHL (number only). Must be opened on local dev server (npm run dev) since keys are only in .env.local; live site shows numbers only. Sandbox answers are canned and not fixed per number. Clean: seed-dummy-tracking.mts clean. Changes not deployed yet.

## Outcome

- ✅ Impact: test orders ready
- 🧪 Tests: verified answers, nothing saved
- 📁 Files: scripts/seed-dummy-tracking.mts
- 🔁 Next prompts: user views locally; production keys
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
