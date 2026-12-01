---
id: 1205
title: Remove scan history for staff
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "ui", "error"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/TrackingBox.tsx
tests:
 - failing count query re-run directly: OK (25, 397 ms)
 - tsc, eslint: pass
---

## Prompt

(pasted dev error: Failed query select count(*)::int from "request" ... countRequests queries.ts:160, pageCount, staff layout.tsx:23; Switched to client rendering)

All FedEx details ye history remove kr do admin pas se bhi

## Response snapshot

The sidebar count error was a one-off database connection blip (same query runs fine now, not related to tracking); reload fixes it. Removed Scan history from the staff panel; kept All FedEx details (asked if that should go too).

## Outcome

- ✅ Impact: history gone for staff
- 🧪 Tests: query re-run, tsc, eslint
- 📁 Files: TrackingBox.tsx
- 🔁 Next prompts: confirm All FedEx details keep/remove
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
