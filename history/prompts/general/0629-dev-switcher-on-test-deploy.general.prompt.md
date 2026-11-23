---
id: 0629
title: Dev switcher on test deploy
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["dev-switcher", "vercel", "auth", "testing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/auth/dev-auth.ts
 - src/app/dev/switch-actions.ts
 - src/app/dev/unlock/route.ts
 - src/app/layout.tsx
 - src/components/dev/DevSwitcher.tsx
tests:
 - npx tsc --noEmit
 - live: /dev/unlock wrong key sets no cookie, right key sets dev_key
---

## Prompt

uper dev me link de do na , qk abhi to ye testing k liye deploy kia he na ? jese developement me tha
(then) mtlb behind k ??

## Response snapshot

The DEV account switcher now also works on the Vercel test deploy, but only in a browser that opened
/dev/unlock?key=<TEST_SWITCH_KEY> (sets an httpOnly dev_key cookie). Without the cookie the server sends no accounts and
refuses devSwitch. Without the TEST_SWITCH_KEY env var (real production) the menu is never rendered. Session cookies get
`secure` for the __Secure- names on https. TEST_SWITCH_KEY was set in Vercel production, deployed and checked live.
"behind" = locked behind a secret key.

## Outcome

- ✅ Impact: one-click account switching on the test site, locked by a key
- 🧪 Tests: tsc PASS, live unlock check PASS
- 📁 Files: 5 (see above)
- 🔁 Next prompts: remove TEST_SWITCH_KEY before real go-live; commit+push
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
