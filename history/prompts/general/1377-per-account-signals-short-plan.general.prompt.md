---
id: 1377
title: Per account signals short plan
stage: plan
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline","signals","firestore","plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (plan only)
tests:
 - none
---

## Prompt

mjhe 4 krna he , k firestore pr ye bhi ho k kis acc k liye hua , ta k sirf whi puche or dekhe

(mid-turn follow-up) pehle short plan

## Response snapshot

Short plan, no code changed: signals per group that sees the change (one Firestore doc per stage, `s_<stage>`, plus existing admin / i_<dept> / d_<hash> / checker / camera), not one per user (all users of a stage see the same list, so one doc is cheaper). Server: one helper rings admin + the from and to stage of a move (shortfalls: reporting and receiving stage), replacing the bare ringAdmin at ~40 call sites. Client: stage accounts stop listening on "admin" and listen on their own stage; on their own signal, the global stamp check is skipped. Daily full check, open and Sync tap stay as safety nets. Risk: a missed call site means that stage misses a change until the next open/sync. Asked user to confirm group-wise signals and which changes a stage must hear.

## Outcome

- Impact: plan only
- Tests: none
- Files: none
- Next prompts: user confirms plan, then implement
- Reflection: ADR-worthy (signal addressing scheme)
