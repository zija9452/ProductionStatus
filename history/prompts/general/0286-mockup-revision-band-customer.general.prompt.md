---
id: 0286
title: Mockup revision band for customer pictures
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["watermark","cloudinary","revisions","portal"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/rev-stamp.ts
 - src/lib/storage/stamp.ts
 - src/lib/requests/queries.ts
 - src/components/requests/ArticleRevisions.tsx
tests:
 - npx tsc --noEmit
 - npx eslint (changed files)
 - curl Cloudinary transformation on a real mockup_rev file (200, band rendered)
---

## Prompt

isi folder k parent or sibling folder me europen sports ka folder he ,us me payment proof me ye feature use kia he pics me , us me btao kesa tareeqa tha ?
ok implement kr do
mr mtlb ?
ok , complete kro , or designer admin ko bhi isi trha show hon gi >>??

## Response snapshot

EuropeanSports used a browser-canvas yellow band under slip photos on download/share. Here: Cloudinary URL transformation adds a yellow band under every mockup_rev picture the customer gets (getRequest files incl. chat, order sourcePics, approvedMockups, orderGroup pic): "J&S · MR-1003 · A1 · Rev 2 · #K7Q4". revRef = deterministic 4-char FNV code per (itemId, rev). Staff (designer/Admin/Incharge) see clean originals with #code next to each Rev in ArticleRevisions.

## Outcome

- ✅ Impact: forwarded customer pictures carry MR, article, customer Rev, reference
- 🧪 Tests: tsc/eslint clean; real Cloudinary file rendered with band
- 📁 Files: 4
- 🔁 Next prompts: owner browser check; optional "Mockup 1003" wording
- 🧠 Reflection: dev-local storage files get no band

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
