---
id: 1361
title: Cloudflare captcha not working
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["cloudflare","r2","captcha","troubleshooting"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1361-cloudflare-captcha-not-working.general.prompt.md
tests:
 - none
---

## Prompt

in ka human captcha work nhi krrha he

## Response snapshot

Troubleshooting for Cloudflare "verify you are human" check failing at signup/login: try incognito, turn off ad blockers/VPN/privacy extensions, use another browser (Chrome/Edge, updated), fix PC date/time, allow cookies/JavaScript, try phone on mobile data (office network/firewall may block it), clear cookies for cloudflare.com. Asked for the exact message/screen if still stuck. Grammar: "Their 'verify you are human' check isn't working."

## Outcome

- ✅ Impact: Fix steps given; no code changes.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: report which step worked or the error text
- 🧠 Reflection: Most common causes are extensions, VPN, and office network.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
