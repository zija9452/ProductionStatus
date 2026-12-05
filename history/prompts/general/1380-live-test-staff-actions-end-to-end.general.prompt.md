---
id: 1380
title: Live test staff actions end to end
stage: general
date: 2026-12-05
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["live-test","signals","offline","workflow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - .data/live-test/LIVE_TEST_PROGRESS.md (gitignored)
 - .data/live-test/lib.mts and step scripts s1–s7, stage, instant, sf*, shp, pic, chat, cf*, adm*, sync* (gitignored)
tests:
 - live: OR-1827-1 Admin new order → Filing Incharge → Hira → Checker (send back + resubmit) → Incharge → Printing → Transfer → Cutting → Receiving → Stitching → Finishing → Packed → SH-10140 → pictures; every ring matched staffAudience
 - live: shortfall OR-1827-1-S1 report and fix (merged); chat; confirmation round on OR-9002-1; courier add/delete (20 rung); Sync now, ring-driven save, offline reload
---

## Prompt

Test continue kro , or update do k kitna kia hogya or kia rehta he

(mid-turn) 3 acc ? q? wo hi acc q nhi ?'

(question answer) Designer step: "Fake folder in test browser (Recommended)"

## Response snapshot

Resumed the paused live test from LIVE_TEST_PROGRESS.md. Built a helper (login with saved state, screen dump, Firestore
signal read before/after, expected audience from staffAudience). Took one new order through every staff stage on the
live site. The office folder (\\srv-1\F) is not reachable from this PC, so with the owner's OK the designer and Printing
used a fake folder inside the browser (OPFS) and Chrome's fake camera. Every action took 0.4–0.9 s (pictures 4 s). Every
Firestore ring matched the expected accounts. Explained that a ring goes to every account that can see the order, not
to the person acting. Findings F1–F10 recorded (main one: the old-design mockup made with an order is not rung).

## Outcome

- ✅ Impact: staff side of the live app checked end to end; signals proven correct per action.
- 🧪 Tests: live runs listed above, all passed; F1–F10 noted, nothing fixed or deployed.
- 📁 Files: only gitignored test scripts and the progress note; memory updated.
- 🔁 Next prompts: owner picks findings to fix; mockup department flow; test-print (Camera) flow; update e2e specs.
- 🧠 Reflection: one-click buttons (no form) skip a ring check unless the step is wrapped first.

## Evaluation notes (flywheel)

- Failure modes observed: a few selector misses (labels not linked, cell text with badges), fixed in the helper.
- Graders run and results (PASS/FAIL): ring checks PASS on every measured action.
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): ring the new old-design mockup codes in create-order.ts (F1).
