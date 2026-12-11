---
id: 1516
title: Block before page loads
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["roles","access","proxy","performance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/proxy.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - npx vitest run (871 pass)
---

## Prompt

loading ho kr phr block hota he page , aesa q ?

## Response snapshot

Cause: the Super Admin check ran inside the page's Suspense body, so the shell and skeleton streamed first and the redirect came after. Fix: src/proxy.ts now checks Billing and Administration (except Product ▾ sections) before rendering; a plain Admin is redirected to /app/overview at once. Only those paths query the session and user; page guards still check too.

## Outcome

- ✅ Impact: No loading flash before the block.
- 🧪 Tests: tsc, eslint, unit tests pass; not browser-tested.
- 📁 Files: proxy.ts
- 🔁 Next prompts: none
- 🧠 Reflection: Streaming pages need access checks before render to avoid a flash.

## Evaluation notes (flywheel)

- Failure modes observed: redirect after streamed skeleton
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
