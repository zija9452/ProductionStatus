---
id: 0222
title: Test print customer changes
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","chat","changes","consistency"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/requests/workflow.ts
 - src/components/work/ActionBox.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (315 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

customer ne changes share ki hen wo bhi to ati hen , dekho kese kahn ati hen mopckup me ?

## Response snapshot

Mockup flow checked: the customer's changes are their chat message, a reply to the Rev message, naming the article and Rev. Admin forwards them, the designer sees them in red on the article, and Earlier revisions shows "↩ You/Customer: …".

Test print now matches:
- c_changes with a note writes a customer message "Test print · Rev n · changes:\n…", a reply to the "Test print sent to customer" move. Without a note it keeps the system line.
- It shows in the customer chat and in Admin's customer chat. Admin's "→ Assign" pop-up forwards it, as the customer's last message.
- The designer/Incharge box shows "↩ Customer asked for changes on TP Rev n: …" in red.
- The staff "Test prints" record and the customer's Earlier revisions show the note.

## Outcome

- ✅ Impact: the customer's test print changes travel the same path as mockup changes.
- 🧪 Tests: 315 pass (c_changes message assertion added).
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; commit.
- 🧠 Reflection: the TP Rev in the message is the count of change requests so far + 1.
