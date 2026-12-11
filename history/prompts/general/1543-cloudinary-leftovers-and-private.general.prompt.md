---
id: 1543
title: Cloudinary leftovers and private files
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["cloudinary","security","storage"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - Cloudinary Admin API listing; DB scan of all text columns
---

## Prompt

cloudinary se sari images bhi delted hen ? is ki ?

(sent while working) or cloudinary sirf isi app ko pics add delete krne de , baki sb ko block rkhe , hmaesa kr skty hen ? k koi or na dekh ske ? isse share pr malsa to nhi hoga , wo share wese bhi hm app pr email or wtp shre kren ge , ye to masla nhi kren ge ,

## Response snapshot

Cloudinary still has 119 files (185 MB): 55 app files from older tests (customers/…, shipments/SH-10137, company/docs, test probe) that nothing in the database points to, plus 64 Cloudinary demo samples. Explained: adding/deleting already needs the secret key only the app server has; viewing is open to anyone holding the exact public link. Proposed making files private (authenticated type) and having the app hand out signed links, only to logged-in users; sharing via the app by email/WhatsApp unaffected; offline picture copies need adjusting. Asked approval to delete the 119 leftovers and start the private-files change.

## Outcome

- Impact: report only
- Tests: API + DB scan
- Files: none
- Next prompts: approval
- Reflection: earlier wipes only deleted files the DB knew about

## Evaluation notes (flywheel)

- Failure modes observed: orphaned files from earlier test runs
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
