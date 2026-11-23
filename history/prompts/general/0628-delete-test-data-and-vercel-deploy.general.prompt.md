---
id: 0628
title: Delete test data and Vercel deploy
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["deployment", "vercel", "data", "env"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - .env.local (vercel link added VERCEL_OIDC_TOKEN)
 - .vercel/ (gitignored)
tests:
 - live curl /staff/login 200, /api/auth/sign-in/username 401 (wrong password, origin OK)
---

## Prompt

ok ,sara test data delte kr do , orders and mockup ka
(then) npm run build kia tha ?? saray errors khatam kiye the ?? [pasted Vercel build error: env() schema.parse failed]
(then) sb dala he yr mene
(then) tm dalo , kro tm
(then) kro na , test data delte kro , or vercel pr deployed ho rha he , hua nhihe to env vars kese ayen ge , ?? or vercel pr deployed kro
(then) or kia dia tha vercel url and better auth ka url ?

## Response snapshot

Deleted all shipments and requests (orders + mockups) in one transaction. The cascades emptied the item, file, history,
message, order sheet, artwork, print/transfer run, shortfall and confirmation tables, plus notification_read. Customers (12),
users, catalog and settings were kept. Code sequences were not reset. Vercel: EMAIL_FROM was missing, which caused the
build failure. All env vars were pushed from .env.local to production. BETTER_AUTH_URL = https://jnsproduction.vercel.app.
Deployed with `vercel deploy --prod` from the local tree; the live login endpoint works.

## Outcome

- ✅ Impact: live at https://jnsproduction.vercel.app, test data removed
- 🧪 Tests: live HTTP checks pass
- 📁 Files: .env.local (OIDC token), .vercel/
- 🔁 Next prompts: commit+push local changes, region sin1, RESEND_API_KEY, reset code sequences?
- 🧠 Reflection: the first env push used the wrong production alias for BETTER_AUTH_URL; fixed after the deploy showed the real domain

## Evaluation notes (flywheel)

- Failure modes observed: positional env arg is deprecated in the Vercel CLI
- Graders run and results (PASS/FAIL): live checks PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
