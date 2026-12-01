---
id: 1095
title: No shipping account for production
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

Add shipping accounts
Select a shipping account for your production key. Once your project is live in production, you can add more shipping accounts , i don not have shipping acc

## Response snapshot

Grammar fix. Stop here and go back/cancel: production can't be done without a real FedEx shipping account, and this has to be the company's. Nothing breaks; sandbox keys still work. Don't open a personal FedEx shipping account just for this (business/credit details, the parcels are the company's anyway). Plan: build + test on sandbox now; later the company links its account (options A/B/C from before). The pending list in FEDEX_TRACKING_PLAN.md already covers this.
