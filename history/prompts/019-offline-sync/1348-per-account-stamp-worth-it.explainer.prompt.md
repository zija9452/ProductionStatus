---
id: 1348
title: Per-account stamp worth it
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "billing", "stamp", "decision"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

ek flow reh gya he , k agr kisi acc se changing ati he to sb acc me check hota he , ise acc wise krna best practice or cheap he ya aese hi ?

## Response snapshot

Recommendation: keep the one shared stamp for now.

Reasons:
1. Neon bills by awake hours. In work hours the database is awake anyway because staff are working, so per-account stamps save almost nothing on Neon.
2. The extra cost is about 3 small list calls per active device per 15 minutes, only when something changed. With 20 devices that is a few hundred light Vercel calls per hour.
3. A per-account stamp must know exactly which rows each page shows. It must also catch rows that leave a page (an order moving out of Printing) and the other tables (shortfalls, confirmations, notifications). One miss means a tablet silently misses new work offline. The shared stamp cannot miss.
4. Most changes are to the same request table, so even a per-table stamp would still wake most devices.

Revisit when devices reach about 100+ or Vercel usage nears its limit. Next options then:
- a per-table stamp by role, which is cheap and safe;
- then per-stage counters, a bigger job.

## Outcome

- ✅ Impact: Decision guidance; no change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
