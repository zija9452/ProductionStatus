---
id: 1288
title: Any machine with two servers
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "hikvision", "adms", "research", "purchase"]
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

koi or machine nhi he jo do server support kren ?

## Response snapshot

Searched. ZKTeco: no model found with two ADMS addresses; community says one server per device, relay is the fix. Hikvision face terminals: separate channels (Hik-Connect cloud, ISUP server, HTTP listening; ISAPI guide mentions adding several listening servers), so likely can send to more than one place - but no source confirms all at once on one model, and switching brand means HikCentral instead of ZKBioTime and our ZK push code would not fit. Recommendation: keep ZKTeco SenseFace 2A + our relay (no extra cost, both systems kept). If they still want a two-destination machine, ask Hikvision dealer to confirm for an exact model in writing.

## Outcome

- ✅ Impact: alternatives checked; stay with ZKTeco + relay
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: purchase decision
- 🧠 Reflection: Hikvision multi-host claim from docs, not tested
