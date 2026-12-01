---
id: 1086
title: FedEx steps after project create
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "api", "explainer", "grammar"]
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

name k bd ? project create k bd ?

## Response snapshot

Grammar fix. After Create: project overview page opens → Test Key (sandbox) section shows API Key + Secret Key (Secret may be shown once / via "show"; copy both) → paste into .env.local as FEDEX_API_KEY / FEDEX_SECRET_KEY / FEDEX_ENV=sandbox → don't paste keys in chat → tell me when done; then I build integration; production keys later via Production Key tab. Labels from memory; screenshot if different.
