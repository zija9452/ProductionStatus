---
id: 0005
title: Mockup layout PDF review
stage: general
date: 2026-10-24
surface: agent
model: claude-opus-5-5
feature: 003-mockup-request
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["mockup-wizard", "ux", "patterns", "recommendation"]
links:
  spec: specs/003-mockup-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

"C:\Users\Administrator\Documents\Software Design-1 Mockup Layout.pdf" kch is trha nhi ho skta ui ? isse related hi milta julta ?? or hmy kese pta chlebga k kon sa style select kia he us ka mock pattern dikhaya jaye ? ya kia flow hona chahiye he , dekho ise , or recommended btai or q ?

## Response snapshot

Read the 3-page PDF (142 MB) by rendering it in the installed Chrome via Playwright. Step 1 customer view: Sport
list with ▼ → product ("Basketball Jersey"), team name, blank front/back pattern of that product with its size
chart, Fabric and Neck Style, Mockup description + ideal image, Front/Back description each with upload, Send.
Gap found: customer_doc (mockup_pattern, size_chart) has no link to a category, so the app cannot know which
pattern belongs to the picked product. Recommended: two-level picker (Sport → Product) with pattern thumbnails,
link patterns/size charts to a product, one card per product laid out like the PDF Step 1. Asked the user to
confirm open choices (fabric/neck style in mockups, shared Designs) before building; suggested an ADR.

## Outcome

- ✅ Impact: recommendation given, nothing built yet
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: user's answers, then spec update and build
- 🧠 Reflection: PDF conflicts with earlier decision "no fabric/sizes in mockup"

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
