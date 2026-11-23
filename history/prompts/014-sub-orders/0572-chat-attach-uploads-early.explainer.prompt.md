---
id: 0572
title: Chat attachments upload on attach
stage: explainer
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["chat", "uploads", "cloudinary"]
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

or chats me jo files attached krte hen jb tk wo sent na ho , cloud pr nhi saved hoti na ?

## Response snapshot

No: they do upload to Cloudinary the moment they are attached (chat.tsx attach → createStaffMessageUpload / customer target → uploadToTarget). Send only writes the database row. A file removed with ✕, or left when the chat or tab closes, stays in the cloud with no row (orphan). Recommended: keep uploading on attach (Send stays quick), delete from the cloud on ✕, and run a daily cleanup of files under replies/ older than a day that have no request_file row. Waiting for yes.

## Outcome

- ✅ Impact: explained only; plan proposed
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner yes or no on the cleanup plan
- 🧠 Reflection: none
