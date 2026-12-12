---
id: 1583
title: Professional email template
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["email","template","invite","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/email/layout.ts (new)
 - src/lib/auth/emails.ts
 - src/components/admin/CustomersAdmin.tsx
 - src/app/(staff)/app/administration/actions.ts
 - tests/unit/email-layout.test.ts (new)
tests:
 - npx tsc --noEmit
 - npx eslint
 - npx vitest run tests/unit/email-layout.test.ts (3 passed)
 - real sample invite sent to owner's own Gmail
---

## Prompt

ab email set hogyi to send email ka aye na msg , copy link nhi chahiye he

(mid-turn) or template bna kr bhejna he email me , with pour company logo along with company name , and professional k krna kia he wo bhi just like professional rela world me hota he

## Response snapshot

Send invite now shows only "Invite emailed to …" when the email went; the copy-link box appears only if the email failed, and the server no longer returns the link when emailed. New shared email layout (src/lib/email/layout.ts): dark header with logo (inline cid attachment from public/jns_logo.png) and company name, orange strip, heading, greeting by club name, message, numbered "What to do next" steps, solid orange button, expiry note, backup link, sign-off, footer with why they got it and "reply to this email", hidden preview line, plain-text copy. Invite, reset and verify emails rewritten in it. Sample invite sent to the owner's own Gmail.

## Outcome

- ✅ Impact: Professional, branded emails; reusable for future action emails.
- 🧪 Tests: tsc, lint, 3 new unit tests pass; sample sent
- 📁 Files: listed above
- 🔁 Next prompts: owner reviews sample; company address/phone in footer
- 🧠 Reflection: avoided promising live tracking (not built).

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): add company address/WhatsApp to footer once known
