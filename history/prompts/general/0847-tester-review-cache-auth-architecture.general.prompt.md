---
id: 0847
title: Tester review of caching, auth, architecture
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["review","auth","caching","architecture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/auth/auth.ts (inspected)
 - src/lib/auth/guards.ts (inspected)
 - src/proxy.ts (inspected)
 - src/lib/db/client.ts (inspected)
 - next.config.ts (inspected)
tests:
 - none
---

## Prompt

whats the caching authentication in this app ? in short , and architecture , rate 10 out of?? act like a tester ,

## Response snapshot

Short tester-style review. Caching: Better Auth cookieCache 5 min; cacheComponents on but no "use cache" usage, so data is fully dynamic; reports/excel no-store; Firestore token cached in memory. Auth: Better Auth email+password (verified) + Google for customers, username for staff, 30-day sessions renewed daily, per-account 5-fail/15-min lock in DB, proxy optimistic cookie redirect + real guards (getUser fresh DB row). Architecture: Next 16 App Router + Server Actions, Drizzle on Neon HTTP, withTx over WebSocket, Firestore signal-only realtime. Ratings: caching 5/10, auth 8/10, architecture 7.5/10. Findings: getUser not memoized (duplicate DB hits per request), withTx new Pool per tx, 5-min stale session after revoke, TEST_SWITCH_KEY passwordless login risk, "jns" fallback secret in signal.ts.

## Outcome

- ✅ Impact: review delivered, no code changed
- 🧪 Tests: none run
- 📁 Files: none modified
- 🔁 Next prompts: memoize getUser with React cache; reuse Pool
- 🧠 Reflection: auth is solid; caching is mostly absent by design

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): wrap getUser in React cache()
