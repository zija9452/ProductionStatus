---
id: 1584
title: Email spam and logo attachment
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["email","spam","logo"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/email/layout.ts
 - src/lib/auth/emails.ts
 - tests/unit/email-layout.test.ts
tests:
 - npx tsc --noEmit
 - npx vitest run tests/unit/email-layout.test.ts (4 passed)
 - sample invite re-sent to owner's own Gmail
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , ye to spam me ayi he , or ye image aese q ? attachemnet ?

## Response snapshot

Logo: the inline (cid) logo shows broken and as an attachment because Gmail hides images in Spam. Changed so that on the live https site the email loads the logo from <site>/jns_logo.png (standard practice, no attachment); only localhost still attaches it, marked inline. Spam: likely causes are the http://localhost link (looks like phishing), a brand-new sender sending a "set your password" email, and a free Gmail sending automated HTML mail. Steps: mark Not spam, add sender to contacts; real fix later is own domain with SPF/DKIM/DMARC via Resend, and https links from the live site.

## Outcome

- ✅ Impact: Logo will show without attachment on the live site.
- 🧪 Tests: tsc ok, 4 unit tests pass; sample sent
- 📁 Files: listed above
- 🔁 Next prompts: test from live site; domain email later
- 🧠 Reflection: cid images are fragile across clients; hosted is the norm.

## Evaluation notes (flywheel)

- Failure modes observed: spam placement in dev
- Graders run and results (PASS/FAIL): tsc PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): test inbox placement from Vercel (https links)
