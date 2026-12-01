---
id: 1206
title: Is tracking done with best practice
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "review"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1206-is-tracking-done-with-best-practice.general.prompt.md
tests:
 - grep: dead code refreshTracking/withTracking/TrackFields, unused track_* selects; no unit tests; server-side date formatting
---

## Prompt

ye sb best practice k sath complete hogya he ?

## Response snapshot

Honest status: works and is safe (keys server-only, customer sees only own shipments, staff action role-checked, never breaks page, test keys never saved), tsc/eslint pass, sandbox tested. Not complete: dead code from removed inline status (refreshTracking, withTracking, TrackFields, unused track_* selects), dates formatted in server timezone (UTC on Vercel, hydration mismatch risk), no unit tests for status mapping, no short cache on customer page, not browser-tested by me, not committed/deployed, production keys pending, dummy data to clean. Offered to do the code fixes now.

## Outcome

- ✅ Impact: gaps listed
- 🧪 Tests: code inspection
- 📁 Files: PHR only
- 🔁 Next prompts: go-ahead for cleanup
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
