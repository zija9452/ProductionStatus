---
id: 0051
title: Bell opens incharge chat tab
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["notifications","chat","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/notifications.ts
 - src/components/work/WorkList.tsx
 - src/components/work/ChatPanel.tsx
tests:
 - tsc clean; vitest pass
---

## Prompt

incharge ne sawal kia he lekin notification r click kia to ss sports pr la rha he , incharge pr lana chahiye he na

(mid-turn) scroll down bhi krna prta he , wo ius pr nhi alat he

## Response snapshot

Bell links now carry the chat tab (&chat=admin_incharge for "Message from Incharge", customer otherwise); WorkList passes it to ChatPanel, which opens that tab first. ChatPanel is keyed by request + tab so switching requests or links resets the tab, and scrolls itself into view when opened from the bell.

## Outcome

- Impact: Incharge question notification opens the Incharge chat
- Tests: unit pass
- Files: listed above
- Next prompts: browser check
- Reflection: ChatPanel previously kept its tab state across requests; keyed now

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
