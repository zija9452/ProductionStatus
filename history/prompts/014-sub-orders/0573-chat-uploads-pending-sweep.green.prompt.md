---
id: 0573
title: Chat uploads pending and sweep
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["chat", "uploads", "cloudinary", "cleanup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/storage/provider.ts
 - src/lib/storage/cloudinary.ts
 - src/lib/storage/pending.ts
 - src/app/upload-actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/requests/chat.tsx
tests:
 - npx tsc --noEmit (pass)
 - eslint src/lib/storage (pass)
 - live Cloudinary check: tagged upload, list by tag, keep (tag removed), drop (404 after)
 - SQL check: sent-ids query, 6-hour claim (first run yes, second no)
---

## Prompt

or chats me jo files attached krte hen jb tk wo sent na ho , cloud pr nhi saved hoti na ?

or agr sent krne se pehle hi remove kr di , ya net chla jaye , ya app bn kr di to /? wese bhi again upload krne pry gi or cloud me storage brhta rhe ga

ek bachao me reverse ho jaye na , rollback ho jaye

best practice kia he is k lioye ??

ok kr do

## Response snapshot

Best practice is used: upload as soon as a file is attached, tagged "chat-pending".
- Both staff and customer chat uploads are tagged.
- When the user presses ✕ on an uploaded file, dropChatUpload deletes it from the cloud right away. It only acts on a chat file (replies/) that no message has; a customer can only drop their own.
- The sweep, sweepPendingUploads, starts after a chat upload and runs at most every 6 hours (an atomic claim in app_setting). For pending files older than 24 hours it checks the database: a file a message has loses the tag, any other file is deleted. This covers an app closed mid-upload, a lost connection and a failed save (the rollback).
- If the connection drops after upload, the files stay uploaded in the chat box and Retry sends them without uploading again (this was already how the box worked).

## Outcome

- ✅ Impact: unsent chat files no longer stay in the cloud
- 🧪 Tests: typecheck, lint, live Cloudinary and SQL checks
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
