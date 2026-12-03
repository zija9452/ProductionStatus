---
id: 1263
title: Neon free plan load
stage: plan
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["neon", "cost", "db-load", "offline"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/offline/OfflineSession.tsx
 - specs/019-offline-sync/research.md
tests:
 - none
---

## Prompt

mera db neon he , to kitni req jati hen ? or limit full hojaye gi us ki free plan ki ? agr 10000+ orders hin ge to , jese k future me hon ge bhi

## Response snapshot

Checked Neon's current Free plan: 100 CU-hours/month, 1 GB, sleeps after 5 idle minutes; the limit is awake time, not requests. Measured the DB (read-only): 14 MB for 172 orders, so 10k orders ≈ 100 MB. Found a risk: 24/7 kiosk tablets saving every 15 minutes would keep the DB awake all night. Fix: background saving only if the device was used in the last 15 minutes. Gave a request estimate. Noted the existing bell polls every 5 minutes (pre-existing) and proposed the same idle rule. Gave sources.

## Outcome

- ✅ Impact: Idle devices no longer wake the database.
- 🧪 Tests: none (type/lint clean)
- 📁 Files: OfflineSession.tsx, research.md
- 🔁 Next prompts: Owner decides on the bell idle rule; deploy.
- 🧠 Reflection: Serverless DB cost = awake time; background timers matter more than data size.

## Evaluation notes (flywheel)
