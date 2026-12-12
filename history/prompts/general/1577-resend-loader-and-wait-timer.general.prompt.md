---
id: 1577
title: Resend loader and wait timer
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["verify-email","reset-password","rate-limit","ux"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/auth/useRetryWait.ts (new)
 - src/app/(auth)/verify-email/verify-email.tsx
 - src/app/(auth)/reset-password/page.tsx
tests:
 - npx tsc --noEmit
 - npx eslint (3 files)
---

## Prompt

Too many requests. Please try again later. timer bhi nhi aya? na hi pta chla k req gyi bhi he ya nhi

(mid-turn) nhi , mene resend pr click kia to koi loader kch aya nhi jisse pta chle k hogyi email sent na hi koi black masg , kch nh aya

## Response snapshot

Better Auth allows 3 emails a minute on /send-verification-email and /request-password-reset and returns a bare 429 with X-Retry-After. Added useRetryWait hook: reads X-Retry-After, counts down, shows "Not sent: too many tries. Please try again in N s." and keeps the button disabled until then. Resend verification button now shows "Sending…" with a spinner, then a "A new link was sent to … Check your inbox and spam folder." message, and can be pressed again. Same loader and countdown on Forgot password "Send reset link".

## Outcome

- ✅ Impact: User always sees sending / sent / not sent with a wait time.
- 🧪 Tests: tsc ok, lint ok; not browser-tested
- 📁 Files: 1 new, 2 edited
- 🔁 Next prompts: Gmail setup
- 🧠 Reflection: in dev the "sent" mail only goes to the outbox file.

## Evaluation notes (flywheel)

- Failure modes observed: no feedback on async button
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
