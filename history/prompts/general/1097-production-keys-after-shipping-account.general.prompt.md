---
id: 1097
title: Production keys after shipping account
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

mtlb k shipping account k bd a jayen gi production keys ??

## Response snapshot

Grammar fix. Yes, mostly: select shipping account → verify it (invoice details or PIN) → accept terms → production keys appear, usually right away for Basic Integrated Visibility (no extra FedEx review like Ship API's "requires validation"). Rarely takes a day or two. Selecting alone isn't enough; verification must pass. From memory, not checked live.
