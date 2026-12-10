---
id: 1414
title: Price list chips layout
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["ui", "admin", "prices", "spacing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/AdminList.tsx
 - src/components/admin/PriceAdmin.tsx
tests:
 - tsc clean; temporary Playwright screenshots 1280/390 (no horizontal overflow), removed after
---

## Prompt

chips k uper neeche gap kam kro zara
(mid-turn) price button uper kro chips k
(mid-turn) Single Piece , Make the p capital

## Response snapshot

AdminList chips wrapper mb-3 → -my-1.5 (all admin lists): below chips 28→10 px, above ~27→21 px (measured from tab text). Price list uses chipsAbove={false}: "+ Price" on the chips' row before them; on phones the search wraps to its own line (phone:basis-full, only in that layout) — before it was cut off. "Single piece" → "Single Piece" in chip and form.

## Outcome

- ✅ Impact: tighter chips, + Price on the chips row, label fixed
- 🧪 Tests: tsc clean; screenshots both widths
- 📁 Files: AdminList.tsx, PriceAdmin.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: first edit put a JSX comment inside a conditional (tsc caught it)
- Graders run and results (PASS/FAIL): tsc PASS, visual PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
