---
id: "0095"
title: "Article-wise approval spec"
stage: spec
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: /sp.specify
labels: ["mockup", "approval", "revisions", "orders"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/013-article-approval/spec.md
  - specs/013-article-approval/checklists/requirements.md
tests:
  - none
---

## Prompt

ab 3 articles hen , hr article separate mockup mana jaye ga na ? ya nh ? is me fields bnao yr , k order id carry kren or new add kr len , lets suppose 2 approved or 3rd wale revision ho to kia wo again 3 articles de ga , ? or teeno me revision hon gi ??jb designer revision k liye den mockup to jitne articles hon utne articles ka alg alg sb k ye article 1 ka he , ye 2 , o ye 3 k liye , isi trha customer alg alg approved kre ga na , ?? aesa hi he ?

okok

/sp.specify Article-wise mockup approval (feature 013). A mockup request has several articles (cards, e.g. Jersey · Home, Jersey · Away, Shorts · Home). Today revisions and approval are per request: the designer uploads Rev N pictures for the whole request and the customer approves or requests changes for the whole request; orders pick a whole approved mockup. Owner wants each article treated separately: (1) Designer's Submit Rev has one upload slot per article; articles already approved are locked and shown as "Approved in Rev N"; every still-open article needs at least one picture in each revision. (2) Customer sees each article card with its pictures and Approve / Request changes (with a note) per article; when every open article has a decision the request returns to J&S; only articles with changes get a new revision; when all articles are approved the mockup is Approved. Admin can also record a phone approval per article. (3) Orders: the order wizard lists approved articles (with mockup code, e.g. MR-1095 · Jersey · Home), from one or more mockups; the order carries each article's mockup code and approved picture; a new article needs a new mockup request first. Owner decisions: customer may order the approved articles right away while others are still in revision; each revision needs at least one picture for every open article; old requests (submitted before this feature) keep the whole-request flow. Incharge review (approve / send back to designer) works per revision as today but shows the pictures per article.

## Response snapshot

Created branch 013-article-approval and spec with 4 stories (customer per-article decisions P1, designer per-article
uploads P1, Incharge/Admin review + phone approval per article P2, orders carry approved articles P2), 14 FRs, edge
cases, 5 success criteria; owner decisions recorded as assumptions; checklist all pass, no clarifications.

## Outcome

- Impact: spec ready for /sp.plan.
- Tests: none
- Files: spec.md, checklists/requirements.md
- Next prompts: /sp.plan for 013.
- Reflection: branch was cut from 012 with all uncommitted 011/012 work carried over.
