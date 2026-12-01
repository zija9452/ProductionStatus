---
id: 1089
title: Company wont share FedEx account
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "api", "sandbox", "explainer", "grammar"]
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

actuall the company is not providing their acc for testing also

## Response snapshot

Grammar fix. Three options: (1) make your own free fedex.com login and register on developer portal — sandbox keys should work without the company's account (FedEx usually shows a test account number in sandbox; not verified live); (2) I build tracking with fake/mock FedEx responses in code so work isn't blocked; (3) for real tracking the company's account is eventually needed, but they don't have to share login — their admin creates the project and gives only API Key + Secret. Recommended 1 + 2 now, 3 later. Asked which to start.
