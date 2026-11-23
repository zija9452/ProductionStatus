---
id: 0129
title: Neon timezone PKT
stage: misc
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["database","timezone"]
links: {spec: null, ticket: null, adr: null, pr: null}
files: []
tests:
 - none
---

## Prompt

db me 5 ghnty peeche q saved krrha he , use pkt kr do na , or ye thk ajaye ga frontend pr thk hi rkho agy na kro 5 hours , or updated at ki hostory kahn save dhoti he ??

## Response snapshot

Times are stored as timestamptz (one absolute moment); Neon shows them in UTC. Ran `ALTER DATABASE neondb SET timezone TO 'Asia/Karachi'` (saved in pg_db_role_setting) so new SQL sessions show PKT; stored values unchanged, app (forces GMT on its HTTP driver, uses absolute times) unaffected; frontend already shows the viewer's local time. updated_at keeps only the last change; full history is in admin_log (Admin changes) and request_history (request moves).

## Outcome

- Impact: Neon SQL editor shows PKT in new sessions
- Next: owner checks Neon console
