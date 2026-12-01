---
id: 1187
title: Free multi tracking options
stage: general
date: 2026-12-01
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["tracking", "couriers", "pricing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1187-free-multi-tracking-options.general.prompt.md
tests:
 - web search: Ship24, 17TRACK, Skynet coverage
---

## Prompt

but is there any free options for multi tracking ?

## Response snapshot

No fully free aggregator: Ship24 ~10 shipments/month free (+100 first month), 17TRACK API prepaid quota (free API amount unconfirmed), AfterShip/TrackingMore small free tiers. Free + unlimited = each courier's own API (FedEx, UPS, DHL free). Suggested: direct APIs for FedEx/UPS/DHL (start FedEx), "Track" link to courier website for Skynet/DHL Linker, same customer status screen. Asked monthly shipment volume.

## Outcome

- ✅ Impact: free options compared, hybrid suggested
- 🧪 Tests: web search
- 📁 Files: PHR only
- 🔁 Next prompts: volume answer → start FedEx client
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
