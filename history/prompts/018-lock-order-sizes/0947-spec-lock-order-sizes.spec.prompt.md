---
id: 0947
title: Spec lock order sizes
stage: spec
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: 018-lock-order-sizes
branch: main
user: Zija Yaseen
command: /sp.specify
labels: ["fabric-use", "printing-paper", "data-snapshot", "spec"]
links:
  spec: specs/018-lock-order-sizes/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/018-lock-order-sizes/spec.md
 - specs/018-lock-order-sizes/checklists/requirements.md
 - specs/017-customer-catalog/fabric-paper-calculation.md
tests:
 - none
---

## Prompt

ok

(/sp.specify) Lock order spec sizes and freeze consumed paper/fabric. Today an order item stores only its style name; panel W×H per size are read live from the style (Width & Height tab), and consumed paper/fabric figures are recomputed live on every page load. So editing a style's sizes, the cutting margin, or the formula later changes old orders' estimate and consumed figures. Requirements (owner 2026-11-28): (1) Until an order goes through Printing, its sizes follow the style live (values entered or corrected later apply automatically). When it goes through Printing, the style's panels and W×H per size are copied into the order and locked; later style edits do not affect it. Panels/sizes still empty at lock time show as "not measured" and are filled from the style once entered (fill-only, a locked value never changes). Shortfalls (redo prints/cuts) use the order's locked sizes. (2) Consumed figures are frozen: paper metres per roll width (60", 64" — widths from Administration paper sizes) saved when the order (or a shortfall redo) goes through Printing; fabric kg and the cutting margin used saved when it goes through Transfer/Cutting. A figure frozen while sizes were missing is recomputed once when the gap is filled, otherwise never changes. Estimate (orders not yet through Printing for paper / Transfer for fabric, and waiting shortfalls) stays live. Existing orders already past Printing/Transfer are backfilled once from today's style sizes and today's formula/margin. Paper formula: Σ(W+0.5)(H+0.5) ÷ roll width ÷ 39.37 (no wastage); fabric: Σ(W+margin)(H+margin) in² → m² × GSM ÷ 1000. Printing's own entered "Paper used" is unchanged.

## Response snapshot

Wrote spec 018 (on main, project convention; no branch created): 3 user stories (lock sizes at first Printing/Cutting with fill-only gaps; freeze consumed paper/fabric figures; one-time idempotent backfill), edge cases, FR-001..FR-013, entities, success criteria. Two clarifications open: FR-007 which cutting margin is saved (margin is per-device localStorage today), FR-013 whether a wrongly locked value can be corrected. Also updated specs/017-customer-catalog/fabric-paper-calculation.md sections 2–3 to the new area-based paper formula.

## Outcome

- ✅ Impact: Spec drafted; checklist passes except 2 clarifications
- 🧪 Tests: none
- 📁 Files: 2 created, 1 updated
- 🔁 Next prompts: owner answers Q1/Q2 → /sp.plan
- 🧠 Reflection: margin not being server-side is the key blocker for freezing fabric

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): spec quality checklist — 1 item pending (clarifications)
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
