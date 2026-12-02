# TuitionRaj V1.0 — User Stories and Acceptance Criteria

> Source: `MASTER_PLAN.md` is authoritative. `PROJECT_SPEC.md` is captured as a conflicting proposal where it makes choices that the master plan leaves open.
> Status: Planning baseline; unresolved business and privacy decisions remain unapproved.

## Guardian (guest)

### G-01 — Submit a tuition request without an account (P0)
As a guardian, I want to submit a tuition requirement without registering so I can request tutor help quickly.

Acceptance criteria:
- A guardian can complete the request flow without signing in.
- The request form works through Bengali text/manual input even if voice or AI is unavailable.
- The guardian can review, correct, and explicitly confirm the structured details before submission.
- A phone number is required; a request cannot be submitted without it.
- An admin follows up one-to-one with the Guardian about the request.
- The admin follows up by phone. No OTP or SMS/email confirmation is required before the initial request submission.
- Only an admin with the explicit `REQUEST_REVIEW` permission and completed MFA can view the request and phone number; access/moderation actions are audited.
- Server-side validation and spam/rate controls apply; the request enters a review state and is not published automatically.
- The confirmation provides a safe reference/next step without exposing private details.
- Confirmation appears on screen and contains no phone number or other submitted private fields.
- Only necessary personal information is collected.
- No OTP is required at initial submission; admin follows up by phone and can verify the number during that conversation.
- Show the request confirmation/reference on-screen. No SMS/email is required for this first flow.
- Admin contact timing/SLA and retention policy remain to be decided before production.

### G-02 — Request correction, cancellation, or support (P0/TBD)
As a guardian, I want a support route for correcting or cancelling a request.

Acceptance criteria:
- The UI offers a support/contact path.
- Self-service edit/cancel capability is not shown as supported until D-015 is decided.
- Contact channel and response expectation are not invented; D-011 and legal/support decisions must be resolved.

## Tutor (authenticated)

### T-01 — Register and sign in (P0)
As a tutor, I want to create an account and sign in securely.

Acceptance criteria:
- Registration and authentication use a maintained, compatible solution.
- Session/cookie protections and server-side role checks are applied.
- Account existence is not disclosed through unsafe error messages.
- Accepted credentials and required phone/email verification follow approved D-006/D-011 policy.

### T-02 — Create and manage my tutor profile (P0)
As a tutor, I want to create and update my profile.

Acceptance criteria:
- A tutor can read/update only their own profile through server-enforced ownership checks.
- Public profile fields are explicitly separated from private account and verification fields.
- Public output contains only approved, allowlisted fields.
- Required and optional profile fields are specified before implementation; portfolio/subdomain scope follows D-009.

### T-03 — Submit verification and see its status (P0)
As a tutor, I want to submit verification evidence and understand its review status.

Acceptance criteria:
- Verification evidence is stored privately and only authorized reviewers can access it.
- Tutor can see status and safe reviewer feedback, but cannot access another tutor's submission.
- Only admin review can approve, reject, or request resubmission; each decision is audited.
- Required evidence, storage provider, retention, and deletion must be approved (D-007, D-008, D-013).

### T-04 — Browse suitable tuition opportunities (P0)
As a tutor, I want to find published and open opportunities relevant to me.

Acceptance criteria:
- Only published/open opportunities are listed.
- Lists support approved relevant filters and pagination.
- Guardian phone, exact address, and other private details are omitted unless an approved workflow state authorizes access (D-005).
- Eligibility is enforced server-side, not only by hiding UI actions.

### T-05 — Apply to an eligible opportunity (P0, blocked by financial decisions)
As an eligible tutor, I want to apply after reviewing the cost and rules.

Acceptance criteria:
- Server checks account/verification eligibility, opportunity state, duplicate application, and balance atomically.
- Cost and reserve/debit/refund consequences are shown before confirmation.
- Duplicate/replayed requests cannot create duplicate applications or charges.
- Implementation is blocked until D-001 through D-004 are decided and documented.

### T-06 — Track my applications and assignments (P0)
As a tutor, I want to see the state of my own applications and assignments.

Acceptance criteria:
- A tutor sees only their own records.
- State changes are shown clearly and stale/closed opportunities cannot be applied to.
- Guardian contact remains private until the exact approved authorization state (D-005).

### T-07 — View wallet and submit a manual top-up (P0, blocked)
As a tutor, I want to see my ledger-backed balance and submit a payment for review.

Acceptance criteria:
- Balance/history derive from an immutable ledger, not a client-supplied value.
- Payment submissions are pending until independent admin verification.
- Duplicate transaction IDs are detected in the approved scope; approval credits exactly once and is audited.
- Packages, prices, recipient accounts, ledger rules, and approval permissions require decisions D-001, D-003, D-011, D-012, and D-013.

## Administrator

### A-01 — Review tutor verification (P0)
As an authorized administrator, I want to review verification submissions and record a decision.

Acceptance criteria:
- Access requires explicit server-side permission.
- Evidence access is authorized, logged, and private.
- Approve/reject/resubmit decisions require a reason where appropriate and create an audit record.
- Staff permission matrix and MFA policy must be decided (D-012).

### A-02 — Moderate guardian requests and publish opportunities (P0)
As an authorized administrator, I want to validate and moderate guest requests before publication.

Acceptance criteria:
- Admin can review, request clarification, reject, or publish through valid state transitions.
- Public opportunities contain no private guardian fields.
- All actions are permission-checked and audited.
- Notifications follow approved provider/privacy policy; Telegram must not receive private guardian details.

### A-03 — Review payments and operate the wallet (P0, blocked)
As an authorized finance administrator, I want to reconcile and approve payments safely.

Acceptance criteria:
- Only authorized staff may act; approval is idempotent and audited.
- Ledger entries are immutable and corrected using compensating entries.
- Concurrent operations cannot overspend or double-credit.
- Financial policy and admin permission decisions must be settled before implementation.

## Platform quality requirements

- Bengali-first, responsive, accessible core journeys work on common mobile viewports.
- Server validates untrusted input and enforces authorization for every protected action/resource.
- Public endpoints use safe errors, pagination, and appropriate rate limits.
- Sensitive information and secrets are excluded from logs and client bundles.
- Critical authentication, wallet, payment, and privacy flows receive integration tests, including ownership, malformed input, replay, concurrency, and failure cases.
- Deployment, backup/restore, monitoring, and rollback are documented and verified before production release.
