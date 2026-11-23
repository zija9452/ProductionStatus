---
id: 0196
title: Sub-orders with On hold spec
stage: spec
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: /sp.specify
labels: ["orders","sub-orders","on-hold","spec"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/014-sub-orders/spec.md
  - specs/014-sub-orders/checklists/requirements.md
tests:
  - none
---

## Prompt

mera sawal choro , on hold ka btao , k jb admin k pas order jaye to pta ho use k ye hold pr he abhi , approved nhi hua he to ??or orders alg a;g chlein yr , mtlb ek me hi sb kch , ye weird lg rha he ? nhi ?? mtlb alg designer ko hi dia he lekin ye kia weird nhi lg rha he ?
mtlb inbox me ek tab hoga on hold ka ?? us me jaye ga ye ?? or order view me kese hoga mtlb ??alg kese show hpga admin ko ?
ok , isi trha then mockup k bhi krna chahiye tha hmy ya nmhi ??
ok

(/sp.specify) Per-article sub-orders with On hold lines. One customer order (OR-1001) is split automatically into one sub-order per article (OR-1001-1, OR-1001-2, ...), each running through production on its own (Admin → Filing → Printing → Transfer → Cutting → Stitching → Finishing → Packing). In the order wizard the customer can also pick articles of their MR whose design is not approved yet (shown "⏳ Design pending"); they give the sizes sheet now (one sheet per article, as built). Such a sub-order is created "On hold": it is not in Admin's Inbox, its move buttons are disabled, and it shows in the Orders list under a "⏳ On hold (n)" chip, greyed, with an "On hold · design not approved" pill, grouped under its parent OR-1001 with the other parts. The order page of a held sub-order shows a yellow banner: "On hold · the design is not approved yet · MR-1001 · A3 (Short) · with <stage>" and a link to the MR. When the customer approves that article's design, the held sub-order is released automatically into Admin's Inbox with a bell "OR-1001-3 · design approved, ready to start". Articles in a mockup are referred to as "MR-1001 · A3"; a sub-order says "from MR-1001 · A3". Dispatch and invoice stay at parent level (OR-1001 groups its parts). Out of scope for now: splitting mockups, partial dispatch rules beyond grouping. Owner wants few choices for customers, flat UI (no rounding, no boxes in boxes), short Roman Urdu answers.

## Response snapshot

- Created branch 014-sub-orders, specs/014-sub-orders/spec.md and the quality checklist (all pass, no clarification markers).
- 5 user stories:
  1. Split into parts
  2. Order a pending design
  3. Admin sees held parts apart
  4. Auto release on approval
  5. One order for the customer, dispatch and invoice
- 17 functional requirements, edge cases, success criteria, assumptions and out of scope.
- Mockups are not split.

## Outcome

- ✅ Impact: spec ready for /sp.plan (or /sp.clarify)
- 🧪 Tests: none
- 📁 Files: 2
- 🔁 Next prompts: /sp.clarify or /sp.plan
- 🧠 Reflection: the uncommitted 013 work came along to branch 014; owner should commit 013 first

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): checklist PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
