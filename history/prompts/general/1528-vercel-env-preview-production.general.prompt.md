---
id: 1528
title: Vercel env preview vs production
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: free text
labels: ["vercel","deployment","env"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1528-vercel-env-preview-production.general.prompt.md
tests:
 - none
---

## Prompt

ok vercel pr deployed kr dia he , lekin env vars me preview and production do q a rhe hen , hr cheez?

## Response snapshot

Explained Vercel's environments: Production (main branch, real site), Preview (every other branch / pull request gets its own test link) and Development (vercel dev). New variables are ticked for all by default, so each shows "Production and Preview". Risk: a preview build of any branch uses the real database and Cloudinary. Recommended: real values Production only; Preview gets a Neon branch database or is turned off; never put TEST_SWITCH_KEY in Production; BETTER_AUTH_URL must be the real domain in Production. No code change.

## Outcome

- ✅ Impact: user understands the two environments and what to change
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: separate preview database?
- 🧠 Reflection: preview sharing the live DB matters now that real data is in

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
