---
id: 0808
title: PWA start page and session length
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["pwa","session","auth"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/0808-pwa-start-page-session-length.general.prompt.md
tests:
 - none
---

## Prompt

jhn jis page se install hoti he whi pae open hota he na , ? or is me session kitna he long ?

## Response snapshot

The installed app does not open the page it was installed from. It opens the manifest's start_url, and without a manifest Chrome refuses to install it. One fixed start_url therefore serves both staff and customers. "/" redirects to /login (src/app/page.tsx), and /login shows the form even when the user is already signed in, because src/proxy.ts only matches /portal and /app. A start page that routes a signed-in user to /app or /portal/status is needed. Session length is in src/lib/domain/auth-rules.ts:58 (customer 30 days, staff 12 hours, set at sign-in in src/lib/auth/auth.ts:121-127) with a 5-minute cookie cache. Installing changes nothing about this. Asked whether to build the manifest, icons and a start page that sends each user to their own page.

## Outcome

- ✅ Impact: explanation only, no code change.
- 🧪 Tests: none
- 📁 Files: this PHR
- 🔁 Next prompts: owner approves building the manifest, icons and start page.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
