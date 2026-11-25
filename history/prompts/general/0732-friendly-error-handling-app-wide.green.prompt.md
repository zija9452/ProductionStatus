---
id: 0732
title: Friendly error handling app wide
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["errors", "ux", "server-actions", "security"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/errors.ts (new)
 - src/lib/safe-action.ts (new)
 - tests/unit/errors.test.ts (new)
 - 11 "use server" files: 86 actions returning { ok, error } wrapped in safe()
 - src/components/ui/Toast.tsx
 - src/components/admin/AdminList.tsx
 - src/components/requests/chat.tsx, MockupWizard.tsx, OldDesignDialog.tsx
 - src/components/work/ActionBox.tsx, ConfirmationList.tsx, ConfirmationTop.tsx, OldDesignPictures.tsx, ShareUpload.tsx, FolderPicker.tsx
 - src/components/ui/FilePicker.tsx
 - src/app/(staff)/app/office-folder/office-folder-check.tsx
tests:
 - npx tsc --noEmit (clean)
 - npx vitest run tests/unit (691 passed)
---

## Prompt

error handling kro , puray m e, k user panic na ho error dekh kr , kia error rkho ge

best practice kia he is ki

ok , puri app pr yhi kr do ,

is app me mene .tsx nhi rkhi he , k .ts and and html ek hi me hoti , complete .ts alg he , is it best pracyice or not ?

## Response snapshot

Three layers: (1) actions' own clear messages unchanged; (2) Postgres codes mapped to plain messages (23505 duplicate, 23503 in use, 23502/23514/22001/22P02/22003 invalid, 08xxx/57P0x/connection → connection); (3) anything else → "Something went wrong and it was not saved… (Ref: XXXXX)" with the full error logged server-side under that Ref. Server: `safe()` wraps every action returning { ok, error } (rethrows Next redirect/notFound). Browser: `friendlyError()` in catch blocks keeps user-meant messages but hides SQL/JS/Next-hidden errors. Test caught "Upload failed" matching "load failed"; fixed with \b. Answered: keeping logic in .ts and UI in .tsx is good practice.

## Outcome

- ✅ Impact: raw "Failed query: insert into …" never reaches the screen.
- 🧪 Tests: 691 pass, new errors.test.ts.
- 📁 Files: see list.
- 🔁 Next prompts: try a failing save in the browser; auth forms (login/complete-profile) keep their own handling.
- 🧠 Reflection: in production Next hides thrown action messages, so specific messages must be returned, not thrown.

## Evaluation notes (flywheel)

- Failure modes observed: regex substring false positive (caught by test)
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
