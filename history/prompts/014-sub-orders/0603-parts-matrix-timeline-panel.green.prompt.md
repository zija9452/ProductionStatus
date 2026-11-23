---
id: 0603
title: Parts matrix and timeline panel
stage: green
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "shortfall", "ui", "parts-matrix", "encoding-fix"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/PartsBar.tsx
 - src/components/work/ConfirmationTop.tsx
 - src/components/work/ShortfallForm.tsx
 - src/components/work/ConfirmationList.tsx
 - src/components/requests/parts.tsx
tests:
 - typecheck; lint; vitest 641/641; grep for mojibake = 0
---

## Prompt

some pieces me jo parts hen all k is ki ui better kro , dekho internet pr k is ki best ui kia ho skto hen , wo rkhen ge , abhi kch khas hi lg rhi he

ok

(Earlier in the same stretch: fix the mojibake (€/Â) in the panel; boxed What waits in the theme's style; fields after the What waits choice; the order code as the default New confirmation; the timeline detail panel; a big Ask again button that opens the box, with Send/Cancel.)

## Response snapshot

- Researched bulk-selection and chip/segmented-control guidance (Elastic EUI, Agriculture DS, Toyota, SAP Fiori) and proposed a pieces × parts matrix. The owner said ok.
- PartsMatrix: parts as columns with head checkboxes (one click for every piece), the row box for the whole piece, a cell for one part, an On hold column and a sticky summary line. Used in the Confirmation and order Shortfall forms.
- Fixed cp1250 mojibake in six files left by PowerShell writes; saved a memory never to edit that way.

## Outcome

- ✅ Impact: 400-piece neck hold in one click; one look in both forms
- 🧪 Tests: typecheck, lint, unit
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check, commit
- 🧠 Reflection: PowerShell's ANSI read/write corrupts UTF-8 here; use Edit or utf-8 Python only
