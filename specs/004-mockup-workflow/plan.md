# Implementation Plan: Mockup Workflow

**Branch**: `004-mockup-workflow` | **Spec**: [spec.md](./spec.md)

## Summary
Pure state machine in `lib/domain/mockup-flow.ts` (allowed actions per role/holder/pending; next holder; required
note; counters), one server action `runMockupAction` that checks auth + department + assignment, applies the move with
an optimistic `WHERE at = expected` update and writes history (and files/messages) in one batch; staff panel "Your
action" box and front files; customer approval, reply and message UI.

## Technical Context
Same stack as 003, no new packages. New columns: `request.pending_rev`, `request.sent_rev`, `request.open_message`.
New table `request_message`. Mockup revision files use `request_file` scope `mockup_rev` (designer uploads with
direct signed uploads, key `customers/<slug>/requests/<id>/mockups/rev-N/...`).

## Constitution Check
III department isolation and assignment on the server PASS · IV pure machine + history every move PASS · V send-back
note/backs/red rows PASS · VII machine tests first PASS · I prototype labels and section order PASS.

## Structure
`src/lib/domain/mockup-flow.ts` + `tests/unit/mockup-flow.test.ts` · `src/lib/requests/workflow.ts` (server apply) ·
`src/app/(staff)/app/work-actions.ts` (staff actions + uploads + designer list) · `src/app/(portal)/portal/[tab]/actions.ts`
(customer approve/changes/reply/message) · `src/components/work/ActionBox.tsx`, `FrontFiles` in `WorkList.tsx` ·
`src/components/requests/CustomerActions.tsx` · staff pages in `[[...page]]/page.tsx` · `tests/e2e/mockup-workflow.spec.ts`.
