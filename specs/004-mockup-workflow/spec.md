# Feature Specification: Mockup Workflow

**Feature Branch**: `004-mockup-workflow`
**Created**: 2026-10-20
**Status**: Draft
**Input**: Internal mockup workflow and customer approval — `SESSION_HISTORY_AND_SPEC.md` §5, §4.1 (approval),
§8, §9; prototype `actionsFor`, `move`, actions `a_fwd a_ask a_send back i_assign i_approve d_submit approve
changes c_reply cmsg a_creply`, customer `detail()`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Mockup moves from Admin to the design team and back (Priority: P1)

Admin opens a new mockup in Inbox, writes an optional note and presses **Send to Mockup Incharge**. The Mockup
Incharge sees it in **Waiting for me**, picks a Mockup Designer, presses **Assign**. The designer sees it in
**My tasks**, uploads mockup images or a zip and presses **Submit Rev 1 to Incharge**. The Incharge reviews the
files and presses **Approve · send to Admin**. Admin presses **Send mockup to customer**.

**Independent Test**: one request goes Admin → Incharge → Designer → Incharge → Admin → Customer; each person sees
it only while they hold it (plus their "all work" lists) and history records every step.

**Acceptance Scenarios**:

1. **Given** a new request, **When** Admin forwards it, **Then** it is "Now with Mockup Incharge" and the customer
   status changes to "Mockup design".
2. **Given** the Incharge, **When** they assign, **Then** only active Mockup Designers (including Incharge+Designer
   users of Mockup) are offered.
3. **Given** the designer, **When** they submit without files, **Then** "Upload the mockup files first."
4. **Given** a submitted Rev 1, **When** the Incharge or Admin opens it, **Then** the files show at the top of the
   panel as "Mockup Rev 1 · by <designer> · waiting for review".
5. **Given** Admin sends it to the customer, **Then** status is "Awaiting your approval" and the customer sees the
   files in "Your mockup is ready".

---

### User Story 2 - Send-backs with notes and revisions (Priority: P1)

Any holder can send work back one step with a reason: Incharge → Admin ("↩ Back to Admin"), Designer → Incharge
("↩ Back to Incharge with query"), Incharge → Designer ("↩ Back to Designer", clears the pending revision), Admin
→ Incharge ("↩ Back to Incharge"). Every send-back needs a note, adds 1 to "Sent back", and shows as a red history
row. Every designer submit raises the revision (Rev 1, Rev 2…).

**Acceptance Scenarios**:

1. **Given** any send-back without a note, **Then** "Write the reason before sending back."
2. **Given** two submits with a send-back between, **Then** revisions are Rev 1 and Rev 2 and Sent back = 1.

---

### User Story 3 - Customer approves or asks for changes (Priority: P1)

On the request page the customer sees the mockup gallery and either **Approve mockup** (status Approved) or writes
what to change and presses **Request changes** (goes back to Admin, "Customer wants changes", counted).

**Acceptance Scenarios**:

1. **Given** Request changes with an empty note, **Then** "Write what you want changed first."
2. **Given** approval, **Then** the mockup shows "Mockup approved" with its files; Admin's row is "Approved by customer".

---

### User Story 4 - Questions and messages (Priority: P2)

Admin can **Ask customer** (note required); the customer sees "Reply needed", the question in Messages, and replies
(with optional files); the request returns to Admin as "Customer replied". At any time the customer can **Message
admin about this request**; Admin sees "Customer message" in Inbox and replies; the reply shows in the customer's
Messages.

### Edge Cases

- Two staff act on the same request at the same moment → only the first succeeds; the second sees "This request was
  already moved. Refresh to see where it is."
- A designer is disabled while holding work → the Incharge sees it under Designers and can take it back with
  "↩ Back to Incharge" acting for the team (Incharge may reassign).
- Files: images, PDF, ZIP, AI, PSD up to 100 MB each; at least one file per submit.
- Mockup Incharge never sees orders; Filing staff never see mockups (department isolation).
- Customer actions are allowed only while the request is with them (approve/changes at "client", reply at "client_q").

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Transitions MUST follow the §9 mockup state machine and the action table in §5; any other move is refused.
- **FR-002**: Each action MUST check the actor's role, department, the request holder and (for designers) assignment,
  and MUST fail if the request moved meanwhile.
- **FR-003**: Send-backs MUST require a note, increment sent-back count, and be shown as red history rows; forward
  actions take an optional note.
- **FR-004**: Designer submit MUST store the files as revision N+1 and set it as pending review; Incharge "Back to
  Designer" clears pending; Admin "Send mockup to customer" marks that revision as sent.
- **FR-005**: Every move MUST write a history row (from, to, action, note, revision, actor, time).
- **FR-006**: Staff pages MUST list: Admin Inbox (with Admin, or open customer message), Mockups (all), With
  customers (client, client_q); Incharge Waiting for me (with Incharge), Designers (with designers of the
  department, grouped by designer), All mockup work; Designer My tasks (assigned to me, with designer), Submitted by
  me.
- **FR-007**: The detail panel MUST show, in prototype order: latest note, front files (pending revision or sent
  mockup), fields, items, customer files (collapsed), "Your action" box, history (collapsed).
- **FR-008**: Customer request page MUST show the approval box at "client", the approved mockup at "done", the
  Messages thread, reply box at "client_q", and "Message admin about this request".
- **FR-009**: Customer-facing status MUST update with every move (Received, Mockup design, Awaiting your approval,
  Approved, Reply needed).

### Key Entities

- **Request** (003) plus: pending revision, sent revision, open customer message flag.
- **Revision files**: request files with scope mockup revision and revision number.
- **Message**: request, from (admin | customer | system), text, files, time.

## Success Criteria *(mandatory)*

- **SC-001**: A full round trip (submit → approve) needs no more than 7 clicks of staff action buttons.
- **SC-002**: 100% of disallowed moves are refused by the server (automated tests over the state machine).
- **SC-003**: No staff member sees a request of the other department (automated test).

## Assumptions

- Email and bell notifications arrive with feature 009; this feature records history and messages only.
- Office-folder copies of mockup files (constitution storage routing) are added with the office-folder work after the
  share check (feature 001 T060); this feature stores mockup files in cloud storage.
