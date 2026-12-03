---
id: 1254
title: ZKTeco cloud option if or not
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "adms", "cloud"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (read ZKPortal/ADMIN-GUIDE-comm-key.md, SECURITY-REPORT.md, README.md)
tests:
 - none
---

## Prompt

[pasted web answer: ZKTeco MB20 / MB20-VL has Cloud Server Setting (ADMS push); steps M/OK > Comm. > Ethernet (IP, mask, gateway, DNS), then M/OK > Comm. > Cloud Server Setting (server address, port), verify online icon; notes: older/non-ADMS firmware may lack cloud push or need a firmware update; local PC sync utility must be on the same LAN]

 and you said that perhaps option is available or not , and if availabe so would we do , and if not ? what we do ? and where to find? read zkt eco folder

## Response snapshot

Read the ZKPortal folder. Our MB20 is fw 6.60 (Apr 2022); push keys exist but are off (IclockSvrFun=0, URL 0.0.0.0), gateway/DNS 0.0.0.0, no HTTPS keys. Where: M/OK > Admin finger > COMM. > Cloud Server Setting (or ADMS); photo only. If there: admin sets gateway/DNS to the router, we build an /iclock receiver in the app, point the machine at it (HTTP, port 80; a small relay if Vercel's HTTPS redirect blocks it), check serial number on each request; punches arrive within seconds. If not: ask dealer in writing for ADMS firmware, or replace with a push-capable model (check the menu before buying); last resort a tiny always-on box (Raspberry Pi) pulling over the LAN; never open port 4370 to the internet. Grammar fixes given.

## Outcome

- ✅ Impact: clear yes/no plan for the cloud option
- 🧪 Tests: none
- 📁 Files: none changed
- 🔁 Next prompts: photo of the COMM. menu and Ethernet screen
- 🧠 Reflection: the pasted text is about the MB20-VL; our older firmware may hide the menu
