---
id: 0861
title: Never check session, attendance access
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: chat
labels: ["auth", "session", "attendance", "security"]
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

kbhi check nhi , jb logout kr dain to ho jaye logout , otherwise 30 din ka time hoga , wese bhi hm to user based kren ge attendance machine se direct connect , to jb tk session hoga tb tk access hoga

## Response snapshot

Advised against never checking. Logout on the same device works either way, but logout from another device, password reset, and a stolen cookie would stay valid for 30 days. The saving is tiny: at most one DB call per active user every 5 minutes. With attendance gating, a per-page attendance check is needed anyway (same as the disable check), so it should sit beside the session check, not replace it. Recommended keeping 5 minutes and offered to make the change if the user still wants it. No code changed.

## Outcome

- ✅ Impact: recommendation only; saved a project memory about attendance-based access
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user decides on cookieCache; attendance integration design
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
