---
id: 1294
title: Real world ZKBioTime forward solution
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "zkbiotime", "adms", "relay", "research"]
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

mera mtlb he k adms me hm jo server link den ge software ka in k , to wo us pr directly push kre ga na req , to jb whn ayne gi to wo hmy bhi push kr de, ye possible he ? , kch to hoga is ka solution internet scroll kro k ye problem kese solve ki he real world me

## Response snapshot

Searched. ZKBioTime has no built-in feature to push punches onward (no webhook found); real world uses two patterns: (1) poll ZKBioTime API every minute (Odoo, ERPNext) - needs ZKBioTime always on; (2) transparent relay/proxy (Fuadekoo/zktecno, alauddin020/zkteco, its-alikhokher/zkt_integration, shabs76 bridge): machine -> our server, which saves a copy and passes every request unchanged to ZKBioTime and returns ZKBioTime's reply to the machine, so all ZKBioTime features (add/delete user) still work. Needs ZKBioTime reachable from our server (cloud server best). Recommended: ZKBioTime on a cloud server + relay on our Vercel app; fallback if ZKBioTime down: we still save punches, ZKBioTime catches up from machine. Replaces earlier one-way helper idea.

## Outcome

- ✅ Impact: found standard solution keeping all ZKBioTime features
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer: cloud install of ZKBioTime; build relay
- 🧠 Reflection: relay on Vercel untested; repos not read in depth
