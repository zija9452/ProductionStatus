---
id: 0854
title: ZKTeco attendance device scan
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco","attendance","network-scan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - LAN scan 192.168.1.0/24 ports 4370/8081/8098/80/8080
---

## Prompt

zkt eco machine he attendance ki , dekhna is ka software chl rha he ?? mere pas nhi he lekin mere ip pr ?/

(follow-up) or me access kr skti hun ? is machine se , kisi or machine me chl rha he

## Response snapshot

No ZKTeco software/services on this PC. LAN scan found the ZKTeco device at 192.168.1.81 (port 4370 open, MAC 00-17-61 = ZKTeco vendor prefix). No ZKBioTime web server (8081/8098) found on the network, so the attendance software is likely a desktop app (ZKTime.Net/ZKAccess) on another PC. Explained that this PC can connect too (ZKTeco software or pyzk read-only), with cautions: permission, comm key, don't clear logs, avoid simultaneous connections.

## Outcome

- Impact: device located; access options explained
- Next prompts: read attendance read-only via pyzk if user wants
