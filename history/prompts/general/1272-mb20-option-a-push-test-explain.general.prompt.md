---
id: 1272
title: MB20 option A push test explain
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "mb20", "push-test"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/zk_push_test.py
 - ZKPortal/push_backup_20261202-170133.json
 - ZKPortal/push_listen.log
tests:
 - manual: read/backup/enable on MB20 over port 4370 (comm key from .env.local)
---

## Prompt

try with option A. and now COMM_KEY stores in env.local use kr lena us k liye

(follow-up, after interrupting the wait step)
ATTENDANCE_MACHINE_USER_ID=
ATTENDANCE_MACHINE_USER_PASS= , is me store hen admin pass and id , lekin isse pehle mjhe btao k kr kia rhe ho ? or cloud option enable ho jaye ga ?

## Response snapshot

Wrote ZKPortal/zk_push_test.py (read/backup/enable/restore/restart/listen; comm key read from .env.local, never printed). Machine has IclockSvrFun=0, ICLOCKSVRURL=0.0.0.0, IclockSvrPort=8081. Backed up to push_backup_20261202-170133.json, started a listener on this PC port 8081, set IclockSvrFun=1, ICLOCKSVRURL=192.168.1.204, IclockSvrPort=8081 (all accepted), sent restart. The user stopped the 3-minute wait. Explained in plain words: this is a LAN-only test of whether the hidden push feature works; the Cloud menu will probably not appear, and what matters is whether the machine calls this PC. Admin ID/password are not needed (port 4370 uses the comm key). Gave the restore command.

## Outcome

- ✅ Impact: push settings changed on the machine and backed up; result not yet known
- 🧪 Tests: none automated
- 📁 Files: zk_push_test.py, backup json, listener log
- 🔁 Next prompts: user decides whether to continue the wait/check or restore
- 🧠 Reflection: say what will change on the device before doing each step
