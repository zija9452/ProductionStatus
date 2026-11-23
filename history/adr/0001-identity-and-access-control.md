# ADR-0001: Identity and Access Control

> **Scope**: Document decision clusters, not individual technology choices.

- **Status:** Accepted
- **Date:** 2026-10-20
- **Feature:** 001-foundation-auth-shells
- **Context:** Two very different user groups share one app: customers (clubs, outside the
  company, self sign-up with Google or email) and ~50 staff (often without email, created by
  Admin). 12 roles with strict department isolation (Mockup vs Filing), one allowed double role
  (Incharge + Designer of the same department), immediate effect of deactivation, and a
  constitution rule that access is enforced on the server.

## Decision

- **Auth library:** Better Auth with the Drizzle adapter on Neon Postgres.
- **Customer identity:** email + password (verification required) or Google; account linking
  (Google trusted); one `customer` row per user with club name + phone.
- **Staff identity:** username + password (username plugin), no self sign-up, no self reset;
  separate `/staff/login` entry; hooks refuse staff on customer endpoints and vice versa.
- **Authorization model:** fields on `user`: `kind`, `roles[]`, `department`, `status`; pure rules
  in `lib/domain/roles.ts` (validation, nav, default page, access matrix).
- **Double role:** active role kept in a signed per-device cookie, re-validated against
  `user.roles` on every request.
- **Enforcement:** `requireCustomer` / `requireStaff` in every layout, page and Server Action;
  `proxy.ts` only redirects; user row loaded per request so disable/role change apply at once.
- **Abuse protection:** Better Auth rate limit with DB storage (5 failures / 15 min).

## Consequences

### Positive

- One session system for both groups; customers and staff can never cross entry points.
- Isolation rules are unit-testable in one pure module and reused for nav and guards.
- Staff without email are supported; Admin keeps control of staff passwords.
- Deactivation and role changes take effect on the next request.

### Negative

- One extra DB read per request for the user row.
- Custom hooks around Better Auth endpoints must be maintained across library upgrades.
- Admin carries the burden of staff password resets.
- Only one double-role pattern is supported; new combinations need a code change.

## Alternatives Considered

- **Better Auth organization/admin plugins for roles:** multi-tenant teams and generic roles do not
  match "one account per customer" + department isolation; would still need custom rules.
- **Separate auth systems for staff and customers:** duplicate sessions, guards and UI; rejected
  by constitution IX.
- **Separate accounts per role instead of a double role:** rejected by the owner (one person,
  two jobs).
- **Guards only in middleware/proxy:** bypassable and not a security boundary; rejected by
  constitution III.
- **Clerk/Auth0 hosted auth:** extra vendor and cost, weaker fit for username-only staff.

## References

- Feature Spec: specs/001-foundation-auth-shells/spec.md
- Implementation Plan: specs/001-foundation-auth-shells/plan.md (research R2–R5, contracts)
- Related ADRs: ADR-0002
- Evaluator Evidence: history/prompts/001-foundation-auth-shells/0004-identity-and-storage-adrs.misc.prompt.md
