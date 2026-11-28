---
id: 0961
title: Ring admin all moves Vercel hobby
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["realtime", "vercel", "cost"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/ring.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/shipments.ts
tests:
 - tests/unit (725 passed), tsc, eslint
---

## Prompt

ok

(mid-turn) or ye 14 roles internally or 10 customers rozana vercel k free hobby k andar rhe ga ?? agr 13 ghnty kam kren to ?

## Response snapshot

Added ringAdmin() (src/lib/requests/ring.ts) and called it on every team/production move (in ringTeam unless the move goes to Admin), customer-only signal sites in workflow, shipment dispatch, shortfall report and every shortfall move. tsc/lint clean, 725 tests pass. Vercel answer: Hobby is personal/non-commercial per Vercel's terms and pricing page, so a factory's business app should be on Pro regardless of usage. Usage estimate for 24 open screens × 13 h × 30 days: the 60 s bell fallback alone ≈ 560k invocations/month, total ≈ 0.8M vs 1M Hobby invocations, and Active CPU (4 h) likely the tighter limit; going over pauses a Hobby team. Suggested raising the bell fallback to 5 minutes (≈ 112k) and checking the Usage tab.

## Outcome

- ✅ Impact: Admin screens live on every move; cost and plan guidance given
- 🧪 Tests: 725 passed
- 📁 Files: 4
- 🔁 Next prompts: user decides bell fallback interval / Vercel Pro
- 🧠 Reflection: estimates are rough; real figures in Vercel Usage

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): bell fallback 60 s → 300 s
