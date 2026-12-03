---
id: 1316
title: Minimize Vercel and Neon usage plan
stage: plan
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "performance", "neon", "vercel", "cost"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

mtlb k aesa krna he k vercel and neon pr heavy usae na rhe , km se km rhe

## Response snapshot

Checked where the background server traffic comes from. The warm-up runs every 15 minutes even when nothing changed (OfflineSession.tsx:76-90). Each run sends:
- a service-worker fetch of every menu page's HTML (a full server render);
- one list call per page and per shortfall list (warm-lists.ts);
- one request per order detail, with everything downloaded again after 24h (details.ts:18).
The notification bell also polls every 5 minutes. The sync runner's 10s tick is local-only unless the outbox has items.

Proposed plan, in order:
1. Change stamp: one tiny request asks "anything changed since X?" and skips the whole warm-up if not. The bell can use the same request.
2. Bulk details: fetch 50 details per request instead of one each.
3. Drop the 24h forced re-download; the ver check already catches changes.
4. Re-save page HTML only on app update or change.
Asked the user to approve before implementing.

## Outcome

- ✅ Impact: Plan proposed; no code changes yet.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: implement steps 1-4 after approval
- 🧠 Reflection: biggest win is skipping unchanged cycles entirely.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): change-stamp endpoint first
