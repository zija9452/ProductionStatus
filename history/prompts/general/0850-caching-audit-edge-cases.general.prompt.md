---
id: 0850
title: Caching audit and edge cases
stage: refactor
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["caching","audit","auth","sessions","testing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/auth/auth.ts
 - src/app/(staff)/app/administration/actions.ts
 - tests/unit/master-cache.test.ts
 - tests/e2e/session-hygiene.spec.ts (new)
tests:
 - vitest 721 pass, tsc clean
 - e2e session-hygiene, master-cache, admin-users, staff-access, rate-limit
---

## Prompt

ok , again audit kro complete application ka caching me , k koi ghtl cache na ho rhi ho ya kch or ? ya phr jo bhi edge cases hon sb dekh lo

(mid-turn) and also rate 10 out of ?

## Response snapshot

Audited all cache layers: use cache (7 master lists), React cache getUser, Better Auth cookieCache, client router, HTTP headers, static pages (/dev/ui, /api/dev-files 404 in prod), module memos (laid layout memo bounded/pure, shareUrls blob cache keyed by unique timestamped names, Firestore token), IndexedDB (folder handle only). Fixed: revokeSessionsOnPasswordReset true (was off by default), login deletes user's expired sessions (887 expired rows found), admin actions wrapped in act() so a failure after a write still clears MASTER_TAG. Remaining: 5-min cookieCache window after revoke/reset (accepted trade-off), one stale render after an Admin edits own roles, 887 old expired rows not deleted (needs consent).

## Outcome

- ✅ Impact: no wrong cache found; 3 edge cases fixed
- 🧪 Tests: unit + e2e
- 📁 Files: 2 modified, 1 test new, 1 test extended
- 🔁 Next prompts: delete old expired sessions; sidebar counts one query
- 🧠 Reflection: biggest real risk was auth sessions, not data caching

## Evaluation notes (flywheel)

- Failure modes observed: none new
- Graders run and results (PASS/FAIL): see tests
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): one-off expired session purge
