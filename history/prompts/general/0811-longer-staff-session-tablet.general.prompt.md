---
id: 0811
title: Longer staff session for tablets
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["auth","session","tablet","kiosk"]
links:
  spec: specs/001-foundation-auth-shells/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0811-longer-staff-session-tablet.general.prompt.md
tests:
 - none (read-only DB check of session lengths; temp script removed)
---

## Prompt

lamba kr den ge hm session , hmy password bhi nhi dena he staff ko , k wo login kren , login hm kr k den ge

## Response snapshot

Checked the current behaviour. Staff get 12h at sign-in (src/lib/domain/auth-rules.ts:58, spec 001 says this is for shared office laptops). Better Auth's default rolling refresh (expiresIn 7d, updateAge 1d; node_modules/better-auth/dist/api/routes/session.mjs:180) sometimes extends a session to now + 7d. The DB shows staff sessions from 12h to 264h and customer sessions from 168h to 720h, so the lengths are not consistent today. Proposal: set session.expiresIn to 30 days and updateAge to 1 day for everyone, so a session stays signed in while it is used and ends after 30 days unused. Change staff to 30 days, update spec 001 and the tests. Since the admin signs in, the tablet's actions are recorded under whichever account is signed in, so use one account per department or tablet. A lost tablet is handled by disabling that account (it stops within 5 minutes). Asked for the length and the account setup before building, and suggested an ADR.

## Outcome

- ✅ Impact: plan only, no code change yet.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: owner picks the session length and accounts, then implement with the manifest and start page.
- 🧠 Reflection: the staff 12h was already being exceeded by Better Auth's default refresh.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
