---
id: 1336
title: Live speed and region check
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "performance", "vercel", "neon", "region"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - curl timings on https://jnsproduction.vercel.app (login, /api/sync/read, /api/auth/get-session, /app/queue)
  - EXPLAIN ANALYZE of the change-stamp query on Neon
---

## Prompt

ok , is me complete best practice use ki gyi he ?? or speed to slow nhi ho gi ? vercel k is projct ka db region kia he ? speed to slow nhi hogi ??? dekho , tets kro https://jnsproduction.vercel.app/

## Response snapshot

Regions:
- Vercel functions run in sin1 (Singapore), set in vercel.json;
- Neon runs in aws ap-southeast-1 (Singapore), on the pooler host;
- requests from here enter at bom1 (Mumbai) and go on to sin1.
Same city for server and database is the main best practice, and it is met.

Live timings (3 tries each, from this PC):
- login page cached: 0.35–0.66 s;
- /api/sync/read (deployed, 401 without login): 0.30–0.37 s;
- get-session: 0.33–0.50 s;
- /app/queue redirect: 0.24–0.27 s.
The stamp query runs in 0.4 ms inside Neon.

Background reads are a GET route, so they do not queue behind button actions.

Not tested: signed-in pages on live, because there are no credentials here.

Honest gaps:
- the stamp is shared by the whole database, so any change anywhere starts a list check;
- the background save has no cross-tab lock;
- parsing up to 3 MB on a weak tablet could cause a short stutter (not measured).

## Outcome

- ✅ Impact: Region and speed verified on live; regions match.
- 🧪 Tests: curl timings, EXPLAIN ANALYZE
- 📁 Files: none
- 🔁 Next prompts: signed-in live test with a test account; optional cross-tab lock
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
