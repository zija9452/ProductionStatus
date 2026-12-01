---
id: 1088
title: FedEx testing account sandbox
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

could we add a testing acccount ?? on fedex ?? for this ?

## Response snapshot

Grammar fix. No separate test account needed: every project automatically gets Test Keys (sandbox), which is the testing environment. Sandbox returns fake/canned responses, doesn't touch real parcels, free. FedEx publishes mock tracking numbers in the Track API docs (sandbox/mock section) — use those, not real numbers. Real parcels only after production keys. Did not quote specific mock numbers (not verified).
