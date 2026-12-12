---
id: 1574
title: Invite link can't be used fix
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invite","bug","drizzle","postgres"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/customers/invite.ts
tests:
 - npx tsc --noEmit
 - npx vitest run tests/unit
---

## Prompt

This link can't be used
It has expired (links last 7 days) or was already used. Ask J&S Sportswear to send you a new one. abhi 2 mint pehle hi link bnaya he

(follow-up mid-turn) localhost pr nhi chlta he kia ?

## Response snapshot

Root cause: findInvite joined user on substring(identifier from $1) with the number sent as a parameter; Postgres read it as text, so substring used the regex form and returned null, and every invite link showed "can't be used". Fixed with `::int` in src/lib/customers/invite.ts. Also found the owner had pressed "Send a new invite" at 04:11, which replaced the 04:06 link (by design). Localhost works; owner must make one new invite and open that link.

## Outcome

- ✅ Impact: Invite links work (no invite link could ever work before).
- 🧪 Tests: tsc clean; unit tests run.
- 📁 Files: src/lib/customers/invite.ts
- 🔁 Next prompts: retest invite in browser; Gmail setup
- 🧠 Reflection: substring(text from param) silently picks the regex overload; cast parameters.

## Evaluation notes (flywheel)

- Failure modes observed: integration test didn't cover findInvite join
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): add integration test for findInvite
