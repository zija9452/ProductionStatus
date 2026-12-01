---
id: 1084
title: FedEx developer API setup steps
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

fedex ki api connect krni hen tracking k liye?? kia krun ? mere pas he account fedex ka , just mjhe developer option btao step by step kia krna he mjhe ?

## Response snapshot

Grammar fix. Step-by-step: developer.fedex.com → log in with existing fedex.com account → create Organization → Create API Project → pick "Track API" → link FedEx account number → get sandbox API Key + Secret Key → later request production keys (project → Production → may need approval). Keys go in .env.local (FEDEX_API_KEY, FEDEX_SECRET_KEY, FEDEX_ENV), never in code/chat. Explained how it works (key+secret → OAuth token valid ~1 hour → Track API with tracking number). Offered to build the integration next.
