---
id: 0052
title: Fix request panel refetch loop
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["bugfix","proxy","performance","notifications"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/proxy.ts
 - src/components/work/WorkList.tsx
 - src/components/ui/NotificationBell.tsx
 - src/lib/realtime/client.ts
tests:
 - temp check on running server: role cookie set on first GET and on role change only, never on POST (pass)
 - tsc, eslint clean; vitest pass
---

## Prompt

loop pr chl gyi he kia koi req ??
(mid-turn) npm run dev me a rhi he bht sdari us me se dekh lo, or page pr bhi rendering likha a rha he
(mid-turn) pasted dev log: POST /app/mockups?open=MR-1078&chat=admin_incharge repeating every ~2 s with staffRequestDetail("MR-1078")

## Response snapshot

DB had no repeated rows. Cause: proxy.ts set the active-role cookie on every request including Server Action POSTs; a cookie change during an action makes Next.js re-render the page, the new rows array re-triggered the panel effect (deps included `rows`), which called staffRequestDetail again: endless loop. Fixes: proxy sets the cookie only on GET page visits and only when the role changes; panel reload keyed on a string of row data (rowsKey) instead of the array identity; Firestore listener fires only on a newer ts (dedup across re-subscriptions); bell loader stable via ref; bell refresh throttled to 1 per 2 s.

## Outcome

- Impact: loop stopped; fewer server calls
- Tests: proxy behaviour verified on running server
- Files: listed above
- Next prompts: user confirms terminal is quiet
- Reflection: setting cookies in proxy for POST requests is a trap with Server Actions

## Evaluation notes (flywheel)

- Failure modes observed: regression introduced earlier in session by proxy cookie on all requests
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment: n/a
