---
id: 1568
title: Remove Google env, separate invite button
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["env","google","invite","admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .env.local
  - .env.example
  - src/lib/env.ts
  - src/components/auth/AuthFrame.tsx
  - src/app/(staff)/app/administration/actions.ts
  - src/components/admin/CustomersAdmin.tsx
tests:
  - npx vitest run (76 files, 934 pass); tsc clean
---

## Prompt

env se bhi remove kr dena wo google wale secret k key , val wese bhi nhi hen , or env dono se

(mid-turn) An email goes to the customer with a link to choose their password. You can also copy the link and send it on WhatsApp. just pehle add ho jaye , jb hm set up kr len ge to yhi link send ka button alg do ,

(mid-turn) or mjhe bta short me ,kia kiya he , or kia reh gya he ? or company email q chahiye hen google email q work nhi kre gi ?

## Response snapshot

- Removed the empty GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from .env.local and .env.example, plus googleEnabled and GoogleIcon.
- Add customer now only adds and opens the customer's page. "Send invite" is a separate button on Details: it emails the link and shows Copy link.
- Short summary of done vs left.
- Explained why Gmail can't be the sender in Resend (DMARC, domain not ours); a Gmail SMTP app password is the alternative.

## Outcome

- Impact: Google fully gone; invite decoupled from add
- Tests: unit pass
- Files: 6
- Next prompts: choose Gmail SMTP vs own domain
- Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
