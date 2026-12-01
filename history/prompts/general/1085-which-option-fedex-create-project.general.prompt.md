---
id: 1085
title: Which option in FedEx create project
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

 API Project banao
- My Projects → Create API Project par click karo.
- Wo poochega "aap kya karna chahte ho?" → "Track" ya "Integrate with FedEx APIs" chuno.
- APIs ki list mein sirf Track API par tick lagao.
- Project ka naam rakho, jaise ProductionStatus Tracking.
- Terms accept karo → Create.

 kia choose krna he ?

## Response snapshot

Grammar fix. Choose the option for managing your own shipments (e.g. "Ship, track and manage my FedEx shipments"), not the integrator/provider/third-party options. Then tick only Track API, pick country, name project, accept terms. Labels from memory, not checked live; asked for a screenshot if options differ.
