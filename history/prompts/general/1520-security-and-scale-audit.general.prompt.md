---
id: 1520
title: Security and scale audit
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: security audit (free text)
labels: ["security","audit","performance","secrets"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1520-security-and-scale-audit.general.prompt.md
tests:
 - npm audit --omit=dev (17: 1 critical, 6 high, 10 moderate)
---

## Prompt

act like a senior tester and developer , and scan complete project , and tell me secuirity issue and koi git pr credential to nhi he ?? attackers hamla kren to kia hack ho skti he ye app ?? malesis script se , or kis trha ? kahn secuirity weak he ? or best practice he ? page slow to nhi hon ge agr 1000000+ data ajaye to ?

## Response snapshot

Read-only audit, no code changed. No real secrets in git or its history (only .env.example placeholders; .env* ignored). Strong points: login rate limit per account, signed session cookie, guards on every API route and server action, security headers, no dangerouslySetInnerHTML, raw SQL only with constants/DB uuids, Firestore signals carry only timestamps. Weak points: (1) Cloudinary files are public URLs forever (invoices, payment slips, artwork) and customer doc names are only slug+timestamp; (2) TEST_SWITCH_KEY on a live deploy = password-free login as anyone; (3) /api/price-list lets a plain Admin download any customer's price list; (4) npm audit 17 issues (firebase/grpc, exceljs/unzipper, websocket-driver) mostly browser-side or low reach; (5) upload size/type not enforced by Cloudinary signature. Scale: lists are paged and indexed, but search uses ILIKE '%q%' across 4 columns (full scan at 1M rows), per-type counts on every load, deep OFFSET paging, growing admin_log/session tables. Offered fixes in priority order.

## Outcome

- ✅ Impact: user has a prioritized list of security and scale risks
- 🧪 Tests: npm audit only
- 📁 Files: this PHR
- 🔁 Next prompts: user to choose which fixes to make
- 🧠 Reflection: biggest real risk is public file URLs, not code injection

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): signed/authenticated Cloudinary delivery for billing files
