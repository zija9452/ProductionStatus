---
id: 1092
title: Confirm FedEx sandbox test key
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

(Pasted FedEx project page:)
API keys
Project members
Settings
Test Key
Test URL: https://apis-sandbox.fedex.com
clipboard copy icon
Date Created    API Key    Secret Key    Location    Account
Nov 30, 2026    
[API key redacted in PHR]
clipboard copy icon
********************************
hidden-icon    Pakistan    740980114
How to use the FedEx testing environment
Chevron icon
1
APIs
1
DISABLED
DISABLED
0
AWAITING CONFIGURATION
AWAITING CONFIGURATION
Chevron icon

Request Production Keys

plus icon
Add Product
SELECTED
0/1
Use commas to search multiple items
search-icon
    API    
Production Status
tooltip-icon
References
    Basic Integrated Visibility    disabled Disabled    
overview
docs

 ye testing acc hi he

## Response snapshot

Grammar fix. Yes — Test Key section, sandbox URL, FedEx-assigned test account 740980114, not the company's. "Disabled" = production status only; sandbox works. Click eye icon to reveal Secret Key, put API key, secret, FEDEX_ENV=sandbox (and optional account no.) in .env.local. Noted the API key was pasted in chat — low risk for sandbox without secret, but don't paste the secret; can regenerate if worried. Don't click Request Production Keys yet. (API key value redacted from this PHR on purpose.)
