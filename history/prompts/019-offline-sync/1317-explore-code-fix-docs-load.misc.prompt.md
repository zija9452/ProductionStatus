---
id: 1317
title: Explore code and fix sync docs
stage: misc
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "docs", "neon", "vercel", "load"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/019-offline-sync/plan.md
  - specs/019-offline-sync/research.md
  - specs/019-offline-sync/tasks.md
  - OFFLINE_SYNC_PLAN.md
  - PROGRESS.md
tests:
  - none
---

## Prompt

code explore kro , docs me thk he kch or kch thk nhi , or unhen bhi update kr dena , ok , or final exact btao kia hor ha he code me , or kia krna chahiye eh short me

## Response snapshot

Explored OfflineSession.tsx, warm-lists.ts, details.ts, sw.ts, runner.ts, NotificationBell.tsx, idle.ts, realtime/client.ts and layout.tsx.

As built, each warm run sends about 3N+14 server calls (N = menu pages) every 15 minutes, even when nothing changed. Details are re-downloaded after 24h, and the bell polls every 5 minutes. The idle rule stops both on unused devices, and the sender tick is local-only.

Fixed the docs:
- plan.md: SW path, the warm.ts file name, and the "2-minute timer".
- research.md: removed the signal-driven warm and "every 5 min" claims, marked the bell idle rule as done, added R8d with the cost and the proposal.
- tasks.md: T027 corrected; added T066–T069.
- OFFLINE_SYNC_PLAN.md: superseded note with the real names.
- PROGRESS.md: pending item 10.

## Outcome

- ✅ Impact: Docs match code; reduction plan recorded as tasks T066–T069 awaiting owner approval.
- 🧪 Tests: none (docs only)
- 📁 Files: 5 docs updated
- 🔁 Next prompts: implement T066 (changed-since call) first
- 🧠 Reflection: Firebase signals exist for bells but not for stage roles; cannot replace polling alone.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): T066
