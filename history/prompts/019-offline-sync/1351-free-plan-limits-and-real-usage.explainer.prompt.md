---
id: 1351
title: Free plan limits and real usage
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["billing", "vercel", "neon", "limits"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - APP_REVIEW.md
tests:
  - npx vercel@latest billing usage (30d, 7d, 3d, 1d)
  - limits read from vercel.com/docs/plans/hobby and neon.com/docs/introduction/plans
---

## Prompt

2 lac calls ? ye free k andar rhe ga testing me

## Response snapshot

Testing: yes, it fits in the free plans.

Vercel Hobby limits (from the docs):
- 1M invocations;
- 4 h Active CPU;
- 1M CDN requests;
- 360 GB-h memory.

Real usage over the last 30 days:
- 133k invocations (13%);
- Active CPU 1.49 h (37%);
- CDN 352k (35%);
- memory 31 GB-h (9%).
Last 7 days: CPU 0.43 h; last day: 0.09 h, including today's live walks.

The 200k calls would be only 20% of invocations. Active CPU is the first limit that full production could reach: 20 users all day could be several times today's testing activity. On Hobby, going over a limit blocks that feature until 30 days pass. Hobby is also for non-commercial use, so plan Pro for real production.

Neon Free (from the docs):
- 100 CU-hours, about 400 h at 0.25 CU;
- 5 GB egress;
- 1 GB storage;
- scale to zero after 5 min;
- going over suspends compute until next month.
Neon usage could not be read from here; the owner should check the Neon dashboard.

Added row 9a to APP_REVIEW.md.

## Outcome

- ✅ Impact: Real usage measured; the limit to watch identified.
- 🧪 Tests: vercel billing usage
- 📁 Files: APP_REVIEW.md
- 🔁 Next prompts: check Neon usage; decide Pro before go-live
- 🧠 Reflection: the CPU limit matters more than the invocation count.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
