---
id: 0812
title: Tablet PWA and 30 day session
stage: general
date: 2026-11-26
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["pwa","session","auth","tablet"]
links:
  spec: specs/001-foundation-auth-shells/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/app/manifest.ts
 - public/icons/icon-192.png
 - public/icons/icon-512.png
 - public/icons/maskable-512.png
 - src/lib/domain/auth-rules.ts
 - src/lib/auth/auth.ts
 - specs/001-foundation-auth-shells/spec.md
 - specs/001-foundation-auth-shells/data-model.md
tests:
 - npx tsc --noEmit (pass)
 - tests/unit/auth-rules.test.ts (18 passed)
 - curl /manifest.webmanifest, <link rel="manifest"> on /staff/login, /icons/icon-512.png 200
---

## Prompt

hk he , hr depart ka alg role acc bna hua he na , explore kro , printing stitching or is jese jitne role hen sb ka alg hoga table

## Response snapshot

Listed the staff accounts in the DB. There are 10 production accounts, each needing its own tablet: printing, transfer, cutting, receiving, stitching, finishing, packing, shipment, shipment.pictures and camera. Built:
- src/app/manifest.ts: standalone, start_url /app (a staff user goes to their default page, no session goes to /staff/login), brand theme color.
- PNG icons (192, 512 and maskable 512) generated from jns_logo.svg with sharp.
- Staff session set to 30 days, and Better Auth expiresIn 30d / updateAge 1d, so a session renews daily while used.
- Spec 001 and its data model updated.
Gave the tablet setup steps.

## Outcome

- ✅ Impact: the app can be installed, and tablets stay signed in while in use.
- 🧪 Tests: tsc pass, auth-rules 18/18, manifest served.
- 📁 Files: see list
- 🔁 Next prompts: install on a real tablet over HTTPS and pin it.
- 🧠 Reflection: existing staff sessions keep their old expiry until the next sign-in or renewal.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
