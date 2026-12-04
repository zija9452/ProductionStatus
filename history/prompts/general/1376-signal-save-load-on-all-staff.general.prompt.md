---
id: 1376
title: Signal save load on all staff
stage: explainer
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline","sync","performance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read only)
tests:
 - none
---

## Prompt

lekin is me abhi ye ho rha he k admin ya printing me koi changing ayi req ayi , to again puray 30 user k acc mtlb tamam staff k acc query krte hen k kch aya un k pas ?? ye overload nhi ho jaye ga ??

## Response snapshot

Confirmed: every staff device listens on the "admin" signal (layout.tsx adds it for all), and every move / new entry rings it. Each open, visible device waits >=10 s (>=60 s apart), asks the global change count (readStamp, cheap), and since the count is global any change makes every device do a full save: list calls, new/changed details only, and the service worker re-downloads every menu page (full server render). Estimated roughly 30 devices x ~8-10 requests per minute at busy times. Not a crash risk but uses Vercel invocations and Neon compute. Proposed options (no code changed): bigger gap, random spread, skip page HTML on signals, per-account change check. Asked user which to do.

## Outcome

- Impact: analysis only, no code change
- Tests: none
- Files: none
- Next prompts: user picks a fix option
- Reflection: global stamp makes the 1-call check useless during busy hours
