---
id: 1455
title: Date search many formats
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["invoicing","billing","search","dates"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/billing/queries.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src/lib/billing (pass)
 - read-only SQL check of 10 date inputs on Neon (all as expected)
---

## Prompt

date , month , year , also in search format

## Response snapshot

The date search now matches one text holding the date in many forms (to_char with "Mon FMDD, YYYY|FMDD Mon YYYY|FMMonth YYYY|FMDD/FMMM/YYYY|DD/MM/YYYY|DD-MM-YYYY|YYYY-MM-DD|FMMM/YYYY|MM/YYYY|MM-YYYY"). Checked on the database: "Dec 9, 2026", "9 Dec", "December", "Dec 2026", "2026", "9/12/2026", "09-12-2026", "2026-12-09", "12/2026" match Dec 9 2026; "Nov" doesn't. Numbers read day/month (Pakistan).

## Outcome

- Impact: search by day, month or year in any common format.
- Tests: tsc, eslint pass; SQL checked.
