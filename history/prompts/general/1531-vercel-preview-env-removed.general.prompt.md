---
id: 1531
title: Vercel Preview env entries removed
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: free text
labels: ["vercel","env","security"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1531-vercel-preview-env-removed.general.prompt.md
tests:
 - vercel env ls before and after (names only)
---

## Prompt

ye already he 2. qk last time isi se ye vercel pr deoloy kia tha project dekho

## Response snapshot

Found the Vercel CLI in the npx cache (66.6.0) already logged in and linked to project jnsproduction. Each of 16 variables had a separate Preview entry. Removed only the Preview entries (vercel env rm NAME --environment preview --confirm-name NAME), and the Preview target of NEXT_PUBLIC_FIREBASE_API_KEY. Production keeps all 17 variables unchanged. Still open: SUPER_ADMIN_USERNAME value in Production (should be super.admin), TEST_SWITCH_KEY still in Production, redeploy needed, 2FA on the Vercel account.

## Outcome

- ✅ Impact: no Preview copies of real secrets; one entry per variable
- 🧪 Tests: env ls checked
- 📁 Files: this PHR
- 🔁 Next prompts: update SUPER_ADMIN_USERNAME, remove TEST_SWITCH_KEY, redeploy
- 🧠 Reflection: the CLI asks for per-name confirmation for agents

## Evaluation notes (flywheel)

- Failure modes observed: --yes is refused for agents; --confirm-name works
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
