---
id: 1323
title: Security and edge cases of plan
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "security", "edge-cases"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/019-offline-sync/research.md
tests:
  - none
---

## Prompt

or secuirity issue and edge cases?

## Response snapshot

Checked the existing /api/sync routes, staffRequestDetail (read-only, marks nothing read), the confirmation schema (no updated_at), and saveDetail/warmDetails.

Security for the new routes:
- the same permission checks, with JSON 401/403 (no redirect);
- page/role can only pick a role the user already holds;
- GET only and read-only, so a link from another site changes nothing;
- no CORS, no-store, and the SW never caches /api;
- at most 50 codes per call; a hidden order comes back as null.

Edge cases:
- the stamp must include history, shortfalls, confirmations and deletions;
- use the server clock with an overlap, plus one full check a day;
- Vercel size and time limits;
- user switch while a call is in flight;
- app version change;
- the outbox overlay must stay;
- offline, idle or hidden tab.

Found two problems in today's code:
- when access is removed, the old copy is never deleted (null answers are ignored);
- saveDetail keeps copies by savedAt age, so T068 could drop work-page copies first.

Recorded all of this in research.md R8d.

## Outcome

- ✅ Impact: Risks listed and documented; no code change.
- 🧪 Tests: none
- 📁 Files: research.md
- 🔁 Next prompts: implement step 1 with these guards
- 🧠 Reflection: removing the 24h refresh needs the eviction rule changed too.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
