---
id: 1477
title: Where payment slips show
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","payments","explainer"]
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

first us pr unpaid bd me paid hoga to masla hoa us pr jo download hui v hen , is wja se remove kr dia invoice se , software status col me rhe ga aese hi , or payment slip kahn show hon gi wo k jo customer ne pload ki hon gi ?]

## Response snapshot

Agreed: no status or PAID stamp on the PDF (a downloaded copy would go out of date); status stays in the app's Status column. Explained where slips show now: Admin Billing "To check" (waiting, with the slip), customer's Balance due card (latest one's state). Gap: after Confirm, a slip isn't linked from Admin's Payments tab or the invoice panel, and rejected slips aren't listed anywhere. Proposed: "Slip" link on each payment (Payments tab + invoice panel), and a "Checked" view under To check for received/rejected slips. Asked to build.

## Outcome

- Impact: explanation; awaiting go-ahead.
