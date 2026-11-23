---
id: 0541
title: Shortfall defaults and warnings plan
stage: plan
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","printing","transfer","warnings"]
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

shortfall me whi aye gi na ?? machine to , default pr hi , or agar designer change kre to bta dia jaye ga na bs, or shortfall me bhi printing transfer k pas whi aye ga , kch or select kia to warning aye gi , jese test ka order ghlt krne pr warning ati thi , aesa hi flow rkhna he m btao kia kro ge short me

## Response snapshot

Plan: (1) designer's Machine starts at the order's; a changed one shows the same red Warn ("Order: <machine>"),
never blocks. (2) Shortfall at Printing / Transfer: "Complete" opens the same Print / Transfer run form, filled from
the order's own run; any different choice shows the warning like test print vs order; saved as that shortfall's
run. Awaiting yes.
