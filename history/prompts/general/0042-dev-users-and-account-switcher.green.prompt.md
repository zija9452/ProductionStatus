---
id: 0042
title: Dev users and account switcher
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["dev-tools","auth","seed"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-dev-users.ts
 - package.json
 - .env.example
 - src/lib/auth/dev-auth.ts
 - src/app/dev/switch-actions.ts
 - src/components/dev/DevSwitcher.tsx
 - src/app/layout.tsx
 - PROGRESS.md
tests:
 - npm run seed:dev-users (12 accounts created)
 - temp check: test-utils session cookie opens /app/queue as Mockup Incharge on the running dev server (200)
 - tsc, eslint clean
---

## Prompt

users me user bnao , Mockup Incharge , Filing Incharge , and is me designers de do 4, or abhi testing and development k liye mushkil ho rha he account logina nd logout krna ,a esa kro uper dropdwon de do , jis pr click krun us ka ccount open ho jaye , customer admin or jitne bhi sab kaha he

## Response snapshot

Added seed script (npm run seed:dev-users) and created 12 staff accounts: Mockup/Filing Incharge, 2 Mockup + 2 Filing designers, 6 production stage users. Added a development-only account menu (DEV pill at the top of every page) listing all active accounts grouped (Admin, Mockup team, Filing team, Production, Customers) with search; one click opens a session via a separate Better Auth instance with the official test-utils plugin, clears the active-role cookie and goes to the account's start page. Rendered only under next dev; server actions refuse outside NODE_ENV=development.

## Outcome

- Impact: switch accounts in one click while testing
- Tests: session cookie verified against running server
- Files: listed above
- Next prompts: manual workflow test with the switcher
- Reflection: designers split 2 mockup + 2 filing (assumed)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
