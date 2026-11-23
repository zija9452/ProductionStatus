---
id: 0021
title: Firebase project setup guide
stage: general
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["firebase","firestore","setup","009"]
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

kese bnaun is k liye new project , or ek acc bnaun to free ko milti he req dono pr ek hi hon gi ya alg alg

## Response snapshot

Recommended a separate Firebase project (same Google account is fine) because free Spark quotas are per project, not per account. Steps: create project (Analytics off), Firestore in production mode (region near Pakistan, e.g. asia-south1, cannot change later), rules signals/* read true write false, register a Web app for firebaseConfig, generate service-account private key, put values in .env.local (NEXT_PUBLIC_FIREBASE_API_KEY / AUTH_DOMAIN / PROJECT_ID / APP_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY), never in git or chat. Signal-only use = a few hundred reads/writes a day, far under free limits.

## Outcome

- Impact: user setting up Firebase
- Tests: none
- Files: none
- Next prompts: /sp.specify 009 bell
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
