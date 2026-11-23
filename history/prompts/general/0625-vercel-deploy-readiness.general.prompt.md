---
id: 0625
title: Vercel deploy readiness check
stage: general
date: 2026-11-23
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["deployment", "vercel", "env"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - npx next build
 - npm audit --omit=dev
---

## Prompt

acha me deploy kr dun vercel pr ?? sb wese hi chle ga na ?? or mera local server wo bhi ?? koi changes krni hen deployment ki wja se ?

## Response snapshot

Production build passes; no code changes needed. On Vercel: add the env vars by hand (BETTER_AUTH_URL = the Vercel URL;
RESEND_API_KEY is empty locally, and in production customer sign-up/reset emails throw without it; skip the Firebase JS
snippet pasted into .env.local). Set the function region to Singapore (sin1) to be near Neon. The local server keeps
working but uses the same Neon DB. Next 16.4.2 has moderate advisories; 16.4.6 fixes them (upgrade offered, not done).

## Outcome

- ✅ Impact: deploy checklist given, build verified
- 🧪 Tests: next build PASS
- 📁 Files: none
- 🔁 Next prompts: Next.js upgrade to 16.4.6, Resend key
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): build PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
