---
id: 1390
title: Which prompt records should not be on git
stage: general
date: 2026-12-05
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["security", "git", "privacy", "phr"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

or kon kon se aese promps hen jo nhi hone chahiye hen git pr ?

## Response snapshot

Scanned history/prompts for DB URLs, Cloudinary URLs, API keys/tokens, JWTs, private keys, secret assignments, typed passwords, phone numbers, emails: none of passwords/keys/DB URLs found. Found: company Gmail in 0843 and 0868; office network IPs (192.168/10.x) in 11 ZKTeco/Raspberry Pi records (0854, 0855, 1005, 1016, 1040, 1255, 1256, 1272, 1276, 1302, 1307); FedEx sandbox test account (FedEx's public test number, fine) in 1092; ZKTeco public contact in 1279 (fine). Key finding: github.com/zija9452/ProductionStatus answers the public API without login (HTTP 200) → repo is public, so every record, plan and business note is readable by anyone. Deleting a file does not remove it from git history. Recommended making the repo private (GitHub Settings → Danger Zone → Change visibility). Asked before changing anything. No files changed.

## Outcome

- ✅ Impact: No secrets in records; repo found public
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: make repo private; optionally remove email/IPs
- 🧠 Reflection: visibility matters more than individual records

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
