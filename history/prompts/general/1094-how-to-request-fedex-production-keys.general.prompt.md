---
id: 1094
title: How to request FedEx production keys
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "api", "production", "explainer", "grammar"]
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

request production keys kese ??

## Response snapshot

Grammar fix. Production needs a real FedEx shipping account linked and verified (the company's) — sandbox test account won't work. Steps (from memory): project → Request Production Keys → add/select FedEx account number → verify account (billing address + recent invoice details, or a PIN by SMS/email/call) → accept production terms → Production Key with API Key + Secret (copy secret at once) → .env.local, FEDEX_ENV=production, real account no. Ways with company: (a) company person does the verify step with you, (b) company admin makes own project and shares only keys, (c) invite them via Project members. Don't request until company agrees; finish sandbox build first.
