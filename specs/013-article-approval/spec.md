# Feature Specification: Article-wise mockup approval

**Feature Branch**: `013-article-approval`
**Created**: 2026-10-27
**Status**: Draft
**Input**: Owner, 2026-10-27: "ab 3 articles hen, hr article separate mockup mana jaye ga na? … lets suppose 2 approved
or 3rd wale revision ho to kia wo again 3 articles de ga? … jb designer revision k liye den mockup to jitne articles
hon utne articles ka alg alg … isi trha customer alg alg approved kre ga na" → agreed: each article of a mockup request
is designed, revised and approved on its own; orders carry approved articles.

## Context (today)

A mockup request (e.g. MR-1095 "Bulldogs 2026") holds several **articles** (cards such as *Jersey · Home*,
*Jersey · Away*, *Shorts · Home*, each with a style and the customer's descriptions and reference pictures). Today the
designer sends one set of revision pictures (Rev 1, Rev 2…) for the whole request, nothing says which picture belongs to
which article, and the customer approves or asks for changes for the whole request. An order picks a whole approved
mockup.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Customer approves or changes each article (Priority: P1)

The customer opens a mockup that J&S sent. Each article is its own card with the pictures for that article in the sent
revision. On each still-open article the customer chooses **Approve** or **Request changes** (with a note saying what
to change). Approved articles are locked. When every open article has a decision, the request goes back to J&S. If at
least one article asked for changes, only those articles get a new revision. When every article is approved, the whole
mockup is **Approved**.

**Why this priority**: this is the owner's main ask; without it a single unwanted article forces every article back
into design.

**Independent Test**: send a 3-article mockup to a customer; approve two and ask changes on the third; the request
returns to J&S showing 2 approved and 1 with the customer's note.

**Acceptance Scenarios**:

1. **Given** a sent revision with 3 open articles, **When** the customer approves Jersey · Home and Jersey · Away and
   asks changes on Shorts · Home with a note, **Then** the request returns to Admin, the two jerseys show "Approved in
   Rev 1", and Shorts · Home shows the note.
2. **Given** the customer has decided on 2 of 3 open articles, **When** they leave the page, **Then** the request stays
   with the customer and their 2 decisions are kept; it returns to J&S only after the 3rd decision.
3. **Given** a "Request changes" without a note, **When** the customer confirms, **Then** it is refused with
   "Write what to change".
4. **Given** the last open article is approved, **When** the customer approves it, **Then** the mockup is Approved and
   leaves the J&S work lists as today.
5. **Given** an approved article, **When** the customer views it, **Then** it has no Approve / Request changes buttons.

---

### User Story 2 - Designer sends pictures per article (Priority: P1)

When the designer submits a revision, the form shows one upload slot per article, titled like the customer's card
(*Jersey · Home*). Articles already approved are shown locked as "Approved in Rev N" with their approved pictures and
take no upload. Every still-open article needs at least one picture; the revision cannot be submitted otherwise.

**Why this priority**: the customer can only approve per article if each picture belongs to an article.

**Independent Test**: on a 3-article request where 2 are approved, the designer's Submit Rev shows 1 upload slot and
2 locked articles; submitting with no picture in the open slot is refused.

**Acceptance Scenarios**:

1. **Given** a new request with 3 articles, **When** the designer submits Rev 1, **Then** each article needs at least one
   picture and each picture is stored for its article.
2. **Given** 2 articles approved in Rev 1, **When** the designer submits Rev 2, **Then** only the third article has an
   upload slot; the two approved articles keep their Rev 1 pictures.
3. **Given** an open article with no picture, **When** the designer submits, **Then** it is refused with
   "<Article>: add at least one picture".

---

### User Story 3 - Incharge and Admin review per article (Priority: P2)

The Mockup Incharge and Admin see a submitted revision as one block per article (pictures under the article's title and
its customer descriptions), with approved articles marked. The Incharge still approves the revision or sends it back to
the designer as today (one decision per revision). Admin sends the revision to the customer as today. When the customer
approves by phone, Admin records the approval **per article** (choosing which open articles were approved), and may
record requested changes per article with a note.

**Why this priority**: review and sending stay as they are; only the layout and the phone approval change.

**Independent Test**: Admin records a phone approval for 1 of 3 articles; that article becomes Approved and the request
stays with the customer for the other two.

**Acceptance Scenarios**:

1. **Given** a submitted Rev 2 with 1 open and 2 approved articles, **When** the Incharge opens it, **Then** they see the
   open article's new pictures and the approved ones marked "Approved in Rev 1".
2. **Given** a mockup with the customer, **When** Admin records "approved by phone" for Jersey · Home, **Then** that
   article is Approved (history says Admin recorded it) and the request stays with the customer until every open
   article has a decision.

---

### User Story 4 - Orders carry approved articles (Priority: P2)

In the order wizard the customer picks **approved articles**, each listed with its mockup code and name
(*MR-1095 · Jersey · Home*) and its approved picture. Articles can come from one or more mockups. Approved articles of a
mockup can be ordered while its other articles are still in revision. Each ordered article keeps its mockup code and
the approved picture, so Filing and production see exactly what was approved. A new article cannot be added in the
order; the wizard says to start a new mockup request.

**Why this priority**: lets the customer move to production sooner; depends on stories 1–2.

**Independent Test**: with Jersey · Home and Jersey · Away approved and Shorts · Home in revision, the order wizard lists
the two jerseys only; an order with them shows MR-1095 and the approved pictures on its articles.

**Acceptance Scenarios**:

1. **Given** MR-1095 with 2 approved and 1 open article, **When** the customer starts an order, **Then** only the 2
   approved articles are offered.
2. **Given** approved articles from MR-1095 and MR-1101, **When** the customer picks one from each, **Then** the order
   holds both, each with its own mockup code and approved picture.
3. **Given** an ordered article, **When** Filing or production open the order, **Then** they see the approved picture of
   that article (not the other articles' pictures).

---

### Edge Cases

- **Requests from before this feature** (revisions without per-article pictures) keep the whole-request flow: whole
  approval, whole order pick, as today.
- **Same article twice** (Jersey · Home and Jersey · Away): each is separate in revisions, approval and ordering; titles
  always include the customer's article name.
- **Customer asks changes on every article**: the whole revision goes back, like today's "Request changes".
- **A question from J&S to the customer** (Ask customer) while articles are being decided: decisions already made are
  kept.
- **Article ordered, then its mockup gets a later revision for other articles**: the ordered article keeps the picture
  it was approved with.
- **Incharge sends a revision back to the designer**: the designer re-submits only the open articles.
- **An article cannot be removed** from a submitted request (as today); if the customer no longer wants it, they ask
  in the conversation and Admin handles it outside this feature.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each article of a mockup request MUST have its own state: *open* or *approved (in Rev N)*.
- **FR-002**: Each revision MUST store its pictures per article; every article open at submit time MUST have at least one
  picture, approved articles none.
- **FR-003**: The designer's Submit Rev MUST show one upload slot per open article and the approved articles as locked
  with their approved pictures.
- **FR-004**: Incharge, Admin and customer views of a revision MUST group pictures by article, titled
  "<Article> · <customer's name>", with approved articles marked "Approved in Rev N".
- **FR-005**: The customer MUST be able to Approve or Request changes (note required) for each open article of the sent
  revision; decisions are saved as they are made.
- **FR-006**: The request MUST return to J&S only when every open article of the sent revision has a decision, and MUST
  record in its history which articles were approved and which need changes (with notes).
- **FR-007**: The mockup MUST become Approved when every article is approved.
- **FR-008**: Admin MUST be able to record a phone approval or phone change request per article, logged as recorded by
  Admin.
- **FR-009**: The Incharge's review stays one decision per revision (approve or send back) as today.
- **FR-010**: The order wizard MUST list approved articles with mockup code, article name and approved picture, from any
  of the customer's mockups, including mockups not yet fully approved.
- **FR-011**: Each ordered article MUST keep its mockup code and approved picture; Filing and production views MUST show
  that picture with the article.
- **FR-012**: The order wizard MUST NOT allow adding an article that is not approved; it MUST point the customer to a new
  mockup request.
- **FR-013**: Requests submitted before this feature MUST keep working with the whole-request flow.
- **FR-014**: Notifications and inbox reasons MUST reflect article decisions (e.g. "Customer approved 2 · changes on 1").

### Key Entities

- **Article (mockup card)**: one line of a mockup request (article, style, customer's name, descriptions, reference
  pictures) — gains a state (open / approved), the revision it was approved in, and the customer's latest change note.
- **Revision picture**: a picture of a revision, now tied to one article.
- **Article decision**: who decided (customer or Admin by phone), approve or changes, note, when, for which revision.
- **Ordered article**: an order line that carries its source mockup code, source article and approved picture.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: When a customer rejects 1 of 3 articles, the next revision asks the designer for that 1 article only
  (0 uploads for approved articles).
- **SC-002**: 100% of revision pictures shown to customers are labelled with the article they belong to.
- **SC-003**: A customer can approve 2 articles and order them without waiting for the third.
- **SC-004**: Every ordered article shows the exact picture the customer approved, and its mockup code, to Filing and
  production.
- **SC-005**: Requests submitted before the feature still complete their whole-request flow without errors.

## Assumptions

- Owner decisions (2026-10-27): approved articles can be ordered right away; each revision needs at least one picture
  per open article; old requests keep the whole-request flow.
- The Incharge's review stays per revision (not per article); only the layout shows articles.
- Sending a revision to the customer stays one action by Admin (all open articles together).
- "Request changes" on an article always needs a note; "Approve" needs none.
- No price or quantity is decided in the mockup; orders keep today's fabric, size sheet and test print steps.
