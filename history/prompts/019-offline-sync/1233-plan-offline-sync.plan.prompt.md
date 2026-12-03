---
id: 1233
title: Plan offline sync best practice
stage: plan
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: /sp.plan
labels: ["offline", "serwist", "dexie", "service-worker", "idempotency", "plan"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/019-offline-sync/plan.md
 - specs/019-offline-sync/research.md
 - specs/019-offline-sync/data-model.md
 - specs/019-offline-sync/contracts/sync.openapi.yaml
 - specs/019-offline-sync/quickstart.md
 - CLAUDE.md
tests:
 - none
---

## Prompt

ok

(/sp.plan 019-offline-sync (work stays on main). Follow best practices.)

## Response snapshot

Wrote plan, research (R1–R12), data model, OpenAPI contract and quickstart. Key decisions:
- Keep the server-rendered screens. A Serwist service worker (configurator mode, the constitution's choice) caches each account's staff pages network-first, plus a build-time precache of JS/CSS. This is preferred over a full local-first rewrite.
- Dexie (the constitution's choice; replaces idb-keyval) for the outbox, details and meta.
- An optimistic overlay hides queued orders.
- A fixed POST /api/sync with an offline_op idempotency ledger in the same transaction.
- Pure syncOutcome conflict rules.
- A Web Locks single runner with backoff and jitter.
- Administration/Reports are never cached.
- A spike first to confirm Serwist + Turbopack precaches /_next/static.

Flagged: SC-006 (5 MB) may need to become 15 MB because page caching stores HTML (to be measured). Stage roles have no realtime signal, so they warm on a 2-minute timer. Next.js experimental.useOffline was rejected. Updated CLAUDE.md via the agent context script. Suggested an ADR.

## Outcome

- ✅ Impact: Plan ready for /sp.tasks (ADR suggested).
- 🧪 Tests: none
- 📁 Files: plan.md, research.md, data-model.md, contracts/sync.openapi.yaml, quickstart.md, CLAUDE.md
- 🔁 Next prompts: /sp.adr offline-architecture; owner confirms page-cache approach + size budget; /sp.tasks.
- 🧠 Reflection: The constitution already named Dexie+Serwist; the old plan's "no new packages" conflicted with it.

## Evaluation notes (flywheel)
