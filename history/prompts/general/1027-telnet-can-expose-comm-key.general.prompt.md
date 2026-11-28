---
id: 1027
title: Telnet can expose comm key
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "security", "telnet"]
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

ok , lekin koi dusra shaks telnet port se jan skta he comm key or phr admin ka pass bhi , to ye to nhi thk

(previous, not recorded: telnet se me yhi se comm key set kr dun kia ?? — answered: no, use the machine menu; Telnet use declined.)

## Response snapshot

Agreed: while Telnet is open, someone skilled on the same network could reach the stored settings, including the Comm Key and the admin password. So the Comm Key only stops casual tools, not a determined person. Real protection, in order: (1) IT isolates the machine on its own network or VLAN, or behind a small firewall router, so only the attendance PC or sync device can reach it, and keeps it off the shared or guest Wi-Fi; (2) dealer firmware with Telnet off; (3) regular backups, and later the app's own untouchable copy of punches, so tampering is caught and can be undone; (4) the admin opens the menu by finger rather than password. Offered to add this to the security report and the email to management.

## Outcome

- ✅ Impact: owner understands the real risk and the fix order
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: IT isolation; dealer firmware; report update
- 🧠 Reflection: no Telnet how-to given
