---
id: 1293
title: ZKBioTime DB API developer portal
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkbiotime", "zlink", "api", "research"]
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

wait , listen, if software is a https, so ofc it has a db ? a cloud db ? which send req to us ? there is developer portal in it ?

## Response snapshot

HTTPS does not mean cloud. ZKBioTime is installed software opened in a browser; its database sits on the same computer it is installed on (cloud only if installed on a cloud server). It has an API (BioTime 8.5 / 9.5 API manuals: token login /api-token-auth/, punches /iclock/api/transactions/; Odoo and ERPNext use it), but it does not send to us: our app must ask it (pull). No webhooks found. No public developer portal; API is a PDF manual. ZKBio Zlink (ZKTeco's real cloud): no public API found. Flyer's "ZKBioTime 3.4" does not match ZKTeco's current 9.x; ask dealer exact version and API manual.

## Outcome

- ✅ Impact: corrected cloud/HTTPS assumption; API confirmed exists (pull)
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer: exact version, API manual, cloud install
- 🧠 Reflection: API details from older manuals and third parties
