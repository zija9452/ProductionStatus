---
id: 0853
title: Security headers clickjacking fix
stage: green
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security","headers","clickjacking","ci-cd"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - next.config.ts
tests:
 - curl -I: all 6 headers present
 - Playwright attack page on 127.0.0.1:8099 framing app: blocked (chrome-error)
 - same-origin iframe (PDF viewer case): loads
 - tsc clean, next build ok
---

## Prompt

1? mtlb iframe open kr skta he ?? or fix kro ise , 2 , kia mtlb ? 3. ye issue nhi he abhi mene admin ko di he testing k liye ye me khud hta dun gi production me , 4. staff pass key ? mtlb ?? code me deployed he kia ye ? , 5. n kisok lgayen ge na , 61? mtlb ? 7. bht lamba kam he sb se end me kren ge , 8. mtlb mjhe ci cd ki zrurt hi ??

## Response snapshot

Added security headers in next.config.ts (CSP frame-ancestors 'self', X-Frame-Options SAMEORIGIN, nosniff, Referrer-Policy, HSTS, Permissions-Policy camera=self). Tested a real clickjacking page: blocked; same-origin framing (reports PDF viewer) still works. Explained npm audit, STAFF_PASSWORD_KEY (env only, never committed), the 5-minute session window, and whether CI/CD is needed.

## Outcome

- ✅ Impact: clickjacking blocked, extra browser protections
- 🧪 Tests: headers + attack page + same-origin
- 📁 Files: next.config.ts
- 🔁 Next prompts: package updates; simple CI
- 🧠 Reflection: SAMEORIGIN needed because the PDF viewer frames own routes

## Evaluation notes (flywheel)

- Failure modes observed: first same-origin check used wrong selector
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): firebase update
