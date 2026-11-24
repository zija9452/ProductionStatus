---
id: 0649
title: Vercel region match Neon
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["vercel", "neon", "region", "performance", "deploy"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - vercel.json
 - PROGRESS.md
 - history/prompts/general/0649-vercel-region-match-neon.general.prompt.md
tests:
 - vercel project inspect jnsproduction → Region iad1
 - DATABASE_URL host → ap-southeast-1 (Singapore)
---

## Prompt

mera vercel or db alg alg region me hen , btana kon se region me , ek hi krna he ta k speed fast ho

## Response snapshot

Checked the regions. Vercel functions are in iad1 (Washington DC, USA), confirmed with vercel project inspect. The Neon DB is in aws ap-southeast-1 (Singapore), from the DATABASE_URL host. Every query was crossing about 15,000 km. Added vercel.json with regions ["sin1"] (Singapore) so the functions sit next to the DB. Moving the DB would need a new Neon project and a data migration, so the function region is the one to move. It takes effect on the next production deploy, and asked before deploying because all of today's uncommitted work would go live with it.

## Outcome

- ✅ Impact: region pinned to sin1 in config (not live yet)
- 🧪 Tests: region checks
- 📁 Files: vercel.json, PROGRESS.md
- 🔁 Next prompts: deploy; then check speed
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
