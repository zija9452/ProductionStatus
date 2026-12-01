---
id: 1087
title: Which FedEx product to select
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

and which product to i selct ?

## Response snapshot

Grammar fix. Select only "Track API" from the API/product list; leave Ship, Rates, Address Validation, Pickup, etc. unticked (more APIs = more approval/paperwork; can add later). If Track isn't listed or wording differs, send a screenshot.
