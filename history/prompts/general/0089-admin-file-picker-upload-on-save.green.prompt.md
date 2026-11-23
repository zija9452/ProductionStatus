---
id: "0089"
title: "Admin file picker upload on save"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["upload", "cloudinary", "admin", "component"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/ui/FilePicker.tsx
  - src/components/admin/DocsAdmin.tsx
  - src/components/admin/CategoriesAdmin.tsx
  - src/components/requests/parts.tsx
  - deleted: src/components/admin/FileUpload.tsx
tests:
  - npm test (244 passed), tsc, eslint
---

## Prompt

jis trha is page me upload k button hen isi trha admin page pr specs and mockuppattern k bhi do , or jb tk save pr click na ho cloudinary pr na dala kro ,

(mid-turn) sb jga isi trha images upload krni he , to is ka ek component bna lo , again and again code nhi likhna opry ga

(earlier in turn) neck style typed but not added was lost on Save -> fixed: typed neck style is saved too.

## Response snapshot

New shared `FilePicker` + `uploadPicked` in src/components/ui/FilePicker.tsx built on the existing FileTile /
AddFileTile tiles and uploadToTarget. Admin size chart / mockup pattern / pattern forms now show the customer-style
dashed "+ Upload" tile with preview; the file is uploaded to Cloudinary only on Save (reused if the save is refused).
Old admin FileUpload removed.

## Outcome

- Impact: no cloud upload before Save in Administration.
- Tests: unit 244 pass; not tried in the browser; e2e not run.
- Next prompts: decide whether customer wizard / chat should also wait for Send.
- Reflection: a refused save after upload leaves one file in the cloud if the admin then closes the form.
