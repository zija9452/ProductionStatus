---
id: 0374
title: Note for you in panel
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["panel","notes","test-print","mockup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/note-for-you.ts
 - tests/unit/note-for-you.test.ts
 - src/components/work/WorkList.tsx
tests:
 - tests/unit/note-for-you.test.ts (3 passed); unit suite
---

## Prompt

ek test print dia note k sath admin ne incharge or designer ko , to wo note bhi to mockup details k andar highlight ho red se , ta k prhne me to aye , aese to pta hoi nhi chl rha , sirf chats me a rha h

(follow-up after proposal: ok — label "Note for you", mockup + order)

## Response snapshot

Staff side panel details: "Note for you" line (red megaphone, bold red, "— sender") with the latest hand-over note sent
to the viewer (Admin → Incharge; Incharge/Admin → that designer via peerId or label name; Admin gets team notes to
Admin). Customer words excluded. Hidden when none. Works on mockups and orders.

## Outcome

- ✅ Impact: hand-over notes visible in details
- 🧪 Tests: new unit tests pass
- 📁 Files: listed above
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a

## Follow-up (same day)

Prompt: "Customer notes / sdsv … / Note for you / Customer: sdsv … use this article jersey's approved test print color in
short. — Admin" — "double double hogya he kia ?"

Fix: Assign quotes the customer's notes as "Customer: …" into the hand-over note; noteForYou now drops that paragraph
when it equals the request's Customer notes (line hidden if nothing else is left). Test added (4 passed).

## Follow-up 2 (same day)

Prompt: "C:\Users\Administrator\Pictures\Capture.PNG , ye double double acha nhi lg rha he , forward ka bhi ,"
(screenshot: Note for you = "Admin: Customer: sdsv … — Filing Incharge")

Fix: ownWords() drops paragraphs that only quote the customer's words (also nested "Admin: Customer: …"). Incharge's
Assign pop-up now forwards Customer and Admin as separate lines; Admin = latest Admin note to the Incharge (any action),
cleaned of the customer quote. Tests 5 in note-for-you.
