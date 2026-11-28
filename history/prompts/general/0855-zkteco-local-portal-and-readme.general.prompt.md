---
id: 0855
title: ZKTeco local portal and README
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco","attendance","portal","docs"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - D:/ZKPortal/zk_portal.py
 - D:/ZKPortal/README.md
tests:
 - pyzk read-only connect: MB20, 131 users, 36802 records
 - portal http://127.0.0.1:5577 /users and / return 200 with data
---

## Prompt

wo mere pc me he , mjhe login ka data chhaiye he users ka , mjhe access krna he , kese krun short me
link do , kis pr chl rha he ??
ary isi ip pr link chl rha he na , wo lin de do , mene bs pass dalwa lun sir se ?
4370 pr zktec chl rha he ,kese pta wo hi to chhaiye he
me kese access krun ? login ka portal dikhao to , ta k me le skun data apne users ka ??
lekin how it is possible yrr?? k us ka koi ui nhi ?? mjhe usi ki ui dikha do na
ui to do , mene data dekhna he , or current data ajaye ga ??
is ko .md me saved kro k kis trha kia kiya he helpful rhe ga ,

## Response snapshot

Confirmed device MB20 at 192.168.1.81:4370 (no comm key; no web UI, only ports 23/4370). Built a read-only local Python portal (pyzk + http.server, 127.0.0.1:5577) with attendance filters, users list, CSV export and refresh. 8765 was blocked by Windows (WinError 10013), so port 5577 is used. Documented everything in D:/ZKPortal/README.md.

## Outcome

- Impact: user can view/export attendance on own PC
- Next prompts: possible sync into ProductionStatus app
