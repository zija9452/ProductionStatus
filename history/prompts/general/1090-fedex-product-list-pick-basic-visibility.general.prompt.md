---
id: 1090
title: FedEx product list pick Basic Visibility
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "api", "explainer"]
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

(Pasted FedEx developer portal product list: Account Verification API, Address Validation API, Advanced Integrated Visibility - Account Number Subscription (Paid), Advanced Integrated Visibility - Tracking Number Subscription (Paid), Associate Accounts API, Basic Integrated Visibility (formerly Track API), Consolidation API, Estimated Duty and Tax API, FedEx Locations Search API, Global Trade API, Ground End of Day Close API, HS Code Classification API, Open Ship API, Pickup Request API, Postal Code Validation API, Rates and Transit Times API, Regulatory API, Service Availability API, Ship API, Trade Documents Upload API — each with Overview/Docs links and descriptions as shown on the portal.)

## Response snapshot

Pick only "Basic Integrated Visibility (formerly Track API)" — free, the old Track API, enough for looking up status by tracking number. Do NOT pick the two "Advanced Integrated Visibility" products (paid monthly fee, push updates). Leave all others unticked. Note quotas/rate limits exist; we'll only check when needed / cache. Next: name project → create → Test Keys.
