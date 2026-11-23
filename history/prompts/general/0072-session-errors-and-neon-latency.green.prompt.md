---
id: 0072
title: Session errors and Neon latency
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["performance","resilience","auth","neon"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/auth/auth.ts
 - src/lib/domain/request.ts
 - src/components/requests/chat.tsx
 - src/components/work/ForwardDialog.tsx
 - src/components/work/ActionBox.tsx
tests:
 - latency probe: Neon select 1 = 1766, 2048, 188, 168, 161, 279 ms; google.com 2.5 s
 - tsc, eslint clean; vitest 231 passed
---

## Prompt

(pasted dev log: APIError Failed to get session, POST /app/queue … forwardToChat … 500 in 18.7s)
ye session q expired ho rha he ?
(mid-turn) itna slow q chl rha he neon ?

## Response snapshot

Not an expired session: Better Auth's session lookup in Neon timed out (18.7 s) during a network slowdown; the forward failed at its first step so nothing was half-saved. Probe showed cold first queries ~2 s, warm ~170 ms (Singapore), and slow general internet. Changes: Better Auth session cookie cache (5 min) to skip a DB round trip per request; Composer, ForwardDialog and ActionBox catch failed server calls and show "Connection problem…" instead of staying busy. Explained why Neon feels slow (scale-to-zero cold start, distance, several sequential queries per page, a new WebSocket pool per transaction) with options.

## Outcome

- Impact: fewer DB calls, no stuck buttons on network errors
- Tests: unit pass
- Files: listed above
- Next prompts: decide on pool reuse / Neon settings
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: unhandled rejections left UI busy
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
