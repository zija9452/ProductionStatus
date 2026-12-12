---
id: 1595
title: Root URL signed-in redirect
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["routing","proxy","auth"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/proxy.ts
tests:
 - npx tsc --noEmit
 - npx vitest run tests/unit/proxy-staff-pages.test.ts (21 passed)
 - curl localhost / without session → 307 /login
---

## Prompt

mene sirf url likha to login pr redirect app likha to login hua auto , ? q aesa ?

## Response snapshot

Cause: src/app/page.tsx always redirects "/" to /login and the proxy did not run on "/", so a signed-in user saw the login page; /app is checked by the proxy and the staff guard. Fix: proxy matcher now includes "/"; with a session, staff go to /app (then their own default page) and customers to /portal/status; without a session, /login as before.

## Outcome

- ✅ Impact: Main address opens the right area for signed-in users.
- 🧪 Tests: tsc ok, proxy tests pass, no-session check OK; signed-in case not browser-tested
- 📁 Files: src/proxy.ts
- 🔁 Next prompts: deploy and check
- 🧠 Reflection: /login itself still shows the form when signed in.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): forward signed-in users from /login too
