---
id: 1091
title: FedEx assign test account accept terms
stage: general
date: 2026-11-30
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fedex", "courier-tracking", "api", "sandbox", "explainer"]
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

(Pasted FedEx portal screen:)
Basic Integrated Visibility
Assign test account
Please select any countries you plan to ship to and from so we can assign an appropriate account for testing in sandbox.
Country/territory

Pakistanclose
chevron-icon
Remove Selection
Accept terms

I have read, understand and agree to be bound by the FedEx Developer Portal License Agreement. I also understand how FedEx intends to use my information.

I am not a vendor who will integrate FedEx technology with a product

## Response snapshot

Good news: FedEx assigns its own sandbox test account, so the company's account isn't needed for testing. Keep Pakistan; optionally add main destination countries. Tick both boxes (license agreement; "I am not a vendor" is true — internal tool, not reselling software). Click Create/Next, then copy Test Keys into .env.local; don't paste in chat.
