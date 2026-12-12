---
id: 1654
title: Clear test data, Cloudinary and counters
stage: general
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["data","cloudinary","cleanup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (database and Cloudinary only)
tests:
 - none
---

## Prompt

remove sample orders , and customer k jo fabric dala tha wo disable , and categories bhi is cust ki disable , adminme real data he categories ka . or sample req delete
cloudinary pics delte kr do sb
counter reset krne hen , sb k sh , or, mr, sr
sb delte kr do cloudinary se
continue , or btao kr kia rhe ho

## Response snapshot

Deleted SR-00001 and its orders SR-00001-1/-2 (with their 2 price estimates, no invoice) and shipment SH-00001 (only item was the sample). Testing-Live-App: fabric Mesh 280 switched off; its 2 styles (Jersey V-Neck, Shorts 2-Pocket) switched off; it had no own categories, and global categories in Admin untouched. Cloudinary: all files deleted (31 test-sample files, then the last 3: Testing-Live-App's 2 size-chart pictures and an orphan ss sports file); 0 left. Counters MR, OR, SR, SH reset to 1 (checked 0 requests and 0 shipments first). Testing-Live-App's 2 size spec records still exist but their pictures are gone.

## Outcome

- Impact: clean start; next numbers MR-00001, OR-00001, SR-00001, SH-00001
- Tests: none
- Files: none
- Next prompts: remove the 2 size spec records?
- Reflection: a stopped tool call may already have run; check before redoing

## Evaluation notes (flywheel)

- Failure modes observed: interrupted delete had run
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
