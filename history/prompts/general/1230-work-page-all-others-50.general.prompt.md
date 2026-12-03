---
id: 1230
title: Work page all others 50
stage: general
date: 2026-12-02
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline", "sync", "decision", "nav"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - OFFLINE_SYNC_PLAN.md
tests:
 - none
---

## Prompt

Should a test-print change be allowed or blocked once the order has gone to production?, well it is better to msintsinm current logic, and except inbox page every page serverreq 50 oflfine , in printing stitching , ok ? mene hr kisi me iinbox nhi nam dia he , bs jis or current req ati hen wo complete ho baki index db me baki 50 ? thk he ??

## Response snapshot

Recorded: keep the current TP change logic (allowed), with "both kept" covering the offline case. Final offline-copy rule for every staff account: the work page (where current requests arrive) keeps all items, and every other page keeps its first 50. Mapped each role's work page from src/lib/domain/nav.ts (Admin Inbox, stage "<Stage> queue", Incharge/Checker Inbox, Camera Test prints, Shipments, To photograph, Designer My tasks) and asked the owner to confirm the table. Gave a grammar fix.

## Outcome

- ✅ Impact: All plan questions answered; offline-copy rule final.
- 🧪 Tests: none
- 📁 Files: OFFLINE_SYNC_PLAN.md
- 🔁 Next prompts: Owner confirms the work-page table; then /sp.specify.
- 🧠 Reflection: "Inbox" in the owner's words = the role's work page, whatever its label.

## Evaluation notes (flywheel)
