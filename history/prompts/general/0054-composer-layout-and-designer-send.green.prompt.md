---
id: 0054
title: Composer layout and designer send
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["chat","ui","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/chat.tsx
 - src/components/work/StaffChat.tsx
 - src/components/work/StaffConversation.tsx
 - src/components/work/ChatMoves.tsx
tests:
 - tsc, eslint clean; vitest pass
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG texxt i put ki ui thk kro incharge acc mehe

## Response snapshot

Screenshot (designer tab) showed the text box squeezed by a long "Back to Incharge with query" button, and no Send. Composer gets `stacked`: with several buttons the box is full width and buttons go on a row below, right-aligned next to the Ctrl+Enter hint; a lone Send stays beside the box (owner's earlier wish). One-button rule narrowed to handing work over the first time (Assign / Send to Incharge); otherwise Send is primary and Approve/Back sit next to it as plain buttons. Customer tab keeps "Send mockup to customer" as the main button with Send beside it.

## Outcome

- Impact: readable input in narrow panels; designers can message the Incharge
- Tests: unit pass
- Files: listed above
- Next prompts: browser check
- Reflection: the one-button rule had removed Send for designers

## Evaluation notes (flywheel)

- Failure modes observed: designer lost plain Send
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
