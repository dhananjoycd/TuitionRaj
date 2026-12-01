# TuitionRaj.com --- PROJECT_PROGRESS.md

> **Purpose:** Live implementation tracker for humans and AI coding
> agents.\
> **Rule:** Update this file after each meaningful implementation task.
> Do not mark work complete based on plans, generated code, or
> assumptions alone.\
> **Last updated:** 2026-12-02

------------------------------------------------------------------------

## 1. Project status

  Field                   Current value
  ----------------------- ---------------------------------------------------
  Project                 TuitionRaj.com
  Product stage           Planning / requirements baseline
  Launch market           Rajshahi, Bangladesh
  Target release          TBD
  Current phase           Phase 0 --- Repository and environment audit
  Overall status          Not yet verified in repository
  Production deployment   Not confirmed
  Database                PostgreSQL planned; actual provider TBD
  Framework               Next.js App Router planned; installed version TBD

**Important:** This is an initial tracker based on the agreed product
concept. It does not claim that the repository, application, database,
or deployment already exists or is complete. The coding agent must
inspect the actual repository and replace unknowns with verified facts.

------------------------------------------------------------------------

## 2. Status legend

-   `NOT STARTED` --- no implementation work verified.
-   `PLANNED` --- scope described, implementation not verified.
-   `IN PROGRESS` --- implementation underway.
-   `BLOCKED` --- cannot proceed until a decision or dependency is
    resolved.
-   `IMPLEMENTED` --- code exists, but required verification may remain.
-   `VERIFIED` --- acceptance criteria and relevant tests/checks passed.
-   `DEFERRED` --- intentionally moved out of current release.
-   `NOT APPLICABLE` --- reviewed and confirmed not needed.

Never use `VERIFIED` without evidence: test names/results, command
output, review record, or deployment verification.

------------------------------------------------------------------------

## 3. Phase tracker

  -------------------------------------------------------------------------
  Phase             Workstream        Status            Evidence / notes
  ----------------- ----------------- ----------------- -------------------
  0                 Repository and    IN PROGRESS       Must inspect actual
                    environment audit                   repository before
                                                        changing files

  1                 Requirements and  PLANNED           `MASTER_PLAN.md`
                    open decisions                      baseline created;
                                                        P0 decisions remain
                                                        open

  2                 Architecture and  IN PROGRESS       Approved UI/UX
                    UX                                  direction, tokens,
                                                        component inventory,
                                                        and homepage layout
                                                        recorded in
                                                        `docs/design/ui-ux-plan.md`;
                                                        route flows and
                                                        permission matrix
                                                        remain to be defined

  3                 Database          NOT STARTED       PostgreSQL/Prisma
                    foundation                          proposed; schema
                                                        not verified

  4                 Authentication    NOT STARTED       Auth
                    and authorization                   solution/version
                                                        TBD

  5                 Tutor and         NOT STARTED       Profiles,
                    guardian core                       verification,
                    flows                               requests, tuition,
                                                        applications

  6                 Wallet and manual BLOCKED           Credit price,
                    payment                             reserve/capture,
                                                        refund policy must
                                                        be approved

  7                 Admin and         NOT STARTED       Admin permission
                    notifications                       matrix and provider
                                                        choices TBD

  8                 Portfolio and     PLANNED           Confirm P0/P1 and
                    subdomains                          hosting wildcard
                                                        DNS/TLS feasibility

  9                 Security,         NOT STARTED       Requires
                    performance,                        implemented
                    release                             application and
                                                        staging environment
  -------------------------------------------------------------------------

------------------------------------------------------------------------

### 2026-12-02 — Approved UI/UX design plan

- **Phase:** 2 — Architecture and UX
- **Status before:** Design planning not started
- **Status after:** Initial visual direction approved and documented; broader architecture/UX work remains in progress
- **Implemented:** Recorded visual identity, proposed color palette, Bengali typography, spacing/radius/shadow system, reusable component inventory, and homepage section layout.
- **Files changed:** `docs/design/ui-ux-plan.md`, `PROJECT_PROGRESS.md`
- **Tests/checks run:** No tests run; documentation-only task.
- **Results:** Plan saved for future review and iteration. No application code was written.
- **Security/privacy notes:** The plan preserves the open decision on guardian contact disclosure and does not expose private contact information in public homepage cards.
- **Known limitations/blockers:** Product decisions listed in `MASTER_PLAN.md` remain open and may change affected UI flows. Repository Git metadata was not present in the inspected directory.
- **Next action:** Continue Phase 2 by defining user flows, route map, authorization matrix, and responsive UI patterns, while recording unresolved product decisions.

------------------------------------------------------------------------

## 4. Feature tracker

### Public website and guardian

  --------------------------------------------------------------------------
  Feature                       Priority Status           Acceptance / notes
  ---------------- --------------------- ---------------- ------------------
  Public landing                      P0 NOT STARTED      Mobile-first
  page                                                    product
                                                          explanation and
                                                          clear CTA

  Tuition request                     P0 NOT STARTED      Guardian can
  form                                                    submit without
                                                          account

  Bengali text                        P0 NOT STARTED      Must work without
  input                                                   voice/AI

  Voice input                         P1 PLANNED          Browser support
                                                          varies; never
                                                          block submission

  AI request                          P1 PLANNED          Server-side only,
  parsing                                                 strict schema,
                                                          human confirmation

  Request                             P0 NOT STARTED      Reference/status
  confirmation                                            confirmation and
                                                          safe notification

  Spam/rate                           P0 NOT STARTED      Required before
  protection                                              public launch

  Guardian phone             P0 decision BLOCKED          Verification
  verification                                            method and
                                                          mandatory status
                                                          TBD

  Guardian request                   TBD BLOCKED          Policy decision
  edit/cancel                                             required
  --------------------------------------------------------------------------

### Tutor

  -------------------------------------------------------------------------------------
  Feature                           Priority Status           Acceptance / notes
  -------------------- --------------------- ---------------- -------------------------
  Tutor                                   P0 NOT STARTED      Secure maintained
  registration/login                                          authentication solution

  Tutor profile                           P0 NOT STARTED      Explicit public/private
                                                              field separation

  Verification                            P0 NOT STARTED      Private file storage
  submission                                                  

  Admin verification                      P0 NOT STARTED      Approve/reject/resubmit
  review                                                      with audit

  Browse tuition                          P0 NOT STARTED      Only published/open
  opportunities                                               opportunities

  Apply to tuition                        P0 NOT STARTED      Server eligibility +
                                                              idempotent credit
                                                              operation

  Application status                      P0 NOT STARTED      Tutor sees only own
  view                                                        applications

  Public tutor                            P1 PLANNED          Scope and public field
  portfolio                                                   allowlist

  Tutor subdomain                         P1 PLANNED          Wildcard DNS/TLS and
                                                              hostname resolution
                                                              required
  -------------------------------------------------------------------------------------

### Admin

  --------------------------------------------------------------------------------
  Feature                               Priority Status           Acceptance /
                                                                  notes
  ------------------------ --------------------- ---------------- ----------------
  Admin authentication                        P0 NOT STARTED      MFA SHOULD be
                                                                  enabled

  Admin dashboard                             P0 NOT STARTED      Work queues and
                                                                  operational
                                                                  status

  Tutor verification                          P0 NOT STARTED      Audited
  management                                                      decisions

  Tuition moderation                          P0 NOT STARTED      Review, publish,
                                                                  pause, close,
                                                                  reject

  Application/assignment                      P0 NOT STARTED      Explicit state
  management                                                      transitions

  Payment review                              P0 NOT STARTED      Independent
                                                                  verification and
                                                                  idempotency

  Wallet adjustment                           P0 BLOCKED          Permission,
                                                                  reason, audit,
                                                                  ledger policy

  Admin permission matrix                     P0 BLOCKED          Must be designed
                                                                  before staff
                                                                  roles expand

  Audit log                                   P0 NOT STARTED      Sensitive state
                                                                  changes and
                                                                  financial
                                                                  actions
  --------------------------------------------------------------------------------

### Wallet and payments

  --------------------------------------------------------------------------------
  Feature                       Priority Status           Acceptance / notes
  ---------------- --------------------- ---------------- ------------------------
  Credit packages                     P0 BLOCKED          Amount and pricing TBD

  Wallet ledger                       P0 BLOCKED          Accounting model and
                                                          invariants to be
                                                          approved

  Manual                              P0 PLANNED          Exact merchant/personal
  bKash/Nagad                                             account policy TBD
  submission                                              

  Duplicate TrxID                     P0 NOT STARTED      Must be scoped by
  detection                                               channel/account

  Admin payment                       P0 NOT STARTED      Must credit once only
  approval                                                

  Application                         P0 BLOCKED          Reserve/capture/refund
  reserve/debit                                           policy TBD

  Refund/release                      P0 BLOCKED          Rules for all
  process                                                 cancellation outcomes
                                                          TBD

  Reconciliation                      P0 NOT STARTED      Ledger vs balance
                                                          projection
  --------------------------------------------------------------------------------

### Platform operations

  ------------------------------------------------------------------------
  Feature                       Priority Status           Acceptance /
                                                          notes
  ---------------- --------------------- ---------------- ----------------
  Private file                        P0 NOT STARTED      Identity
  storage                                                 evidence
                                                          private; signed
                                                          access

  Transactional                       P0 NOT STARTED      Provider and
  notifications                                           budget TBD

  Telegram admin                      P1 PLANNED          No private
  alerts                                                  guardian details

  Error monitoring                    P0 NOT STARTED      No sensitive
                                                          payload logging

  Backups and                         P0 NOT STARTED      Restore test
  restore                                                 required

  Staging                             P0 NOT STARTED      Separate
  environment                                             credentials and
                                                          data

  Production                          P0 NOT STARTED      Runbook and
  deployment                                              rollback
                                                          required

  Wildcard DNS/TLS                    P1 BLOCKED          Needed for tutor
                                                          subdomains

  Security review                     P0 NOT STARTED      Threat model and
                                                          release
                                                          checklist
  ------------------------------------------------------------------------

------------------------------------------------------------------------

## 5. Open decisions and blockers

These must be decided by the product owner. Agents must not invent
values.

  ----------------------------------------------------------------------------------
  ID                Decision                   Status            Blocks
  ----------------- -------------------------- ----------------- -------------------
  D-001             Credit package amounts and OPEN              Wallet and top-up
                    prices                                       UI

  D-002             Credit cost per tuition    OPEN              Application flow
                    application                                  

  D-003             Reserve vs immediate debit OPEN              Wallet
                    model                                        implementation

  D-004             Refund rules for every     OPEN              Wallet
                    cancellation/rejection                       implementation
                    case                                         

  D-005             When guardian phone/exact  OPEN              Authorization and
                    address is revealed                          application UI

  D-006             Guardian phone             OPEN              Request workflow
                    verification method                          

  D-007             Required tutor             OPEN              Verification
                    verification evidence                        workflow

  D-008             Verification document      OPEN              Privacy and storage
                    retention/deletion period                    

  D-009             Portfolio/subdomain is P0  OPEN              Architecture and
                    or P1                                        hosting

  D-010             AI assistant is P0 or P1   OPEN              AI integration

  D-011             SMS/email provider and     OPEN              Notifications/OTP
                    budget                                       

  D-012             Admin permission matrix    OPEN              Admin
                    and MFA                                      implementation

  D-013             Hosting/database/storage   OPEN              Deployment
                    provider                                     architecture

  D-014             Public reviews in V1.0?    OPEN              Data model and
                                                                 moderation

  D-015             Guardian request           OPEN              Request workflow
                    edit/cancel policy                           
  ----------------------------------------------------------------------------------

Record decisions with owner, date, rationale, and affected docs in
`docs/decisions/decision-log.md`.

------------------------------------------------------------------------

## 6. Repository audit checklist

Complete this before coding:

-   [ ] Inspect current directory and repository structure.
-   [ ] Check `git status` and preserve all existing user changes.
-   [ ] Identify package manager and lockfile.
-   [ ] Record Node.js version.
-   [ ] Record Next.js, React, TypeScript, Prisma, and auth package
    versions.
-   [ ] Inspect existing `.env` handling without printing secret values.
-   [ ] Identify existing routes, components, services, schemas, and
    tests.
-   [ ] Identify database connection and migration status without
    exposing credentials.
-   [ ] Run existing lint/typecheck/tests/build where available.
-   [ ] Record current deployment and hosting assumptions.
-   [ ] Create `docs/architecture/repository-audit.md`.

Audit result: - Repository path: TBD - Package manager: TBD - Node
version: TBD - Framework version: TBD - Database state: TBD - Existing
test commands: TBD - Existing deployment: TBD - Findings: TBD

------------------------------------------------------------------------

## 7. Verification log

Append new entries; do not erase old evidence.

  --------------------------------------------------------------------------
  Date           Area           Command / test Result         Evidence /
                                                              notes
  -------------- -------------- -------------- -------------- --------------
  2026-12-02     Planning       Document       RECORDED       Initial
                 baseline       review                        requirements
                                                              and agent
                                                              workflow
                                                              documented; no
                                                              code
                                                              verification
                                                              implied

  --------------------------------------------------------------------------

For each implementation task, record: - Exact command. - Pass/fail
result. - Relevant test file or CI run. - Any skipped test and reason. -
Known residual risk.

------------------------------------------------------------------------

## 8. Recent changes

### 2026-12-02 --- Initial project documentation baseline

-   Created the initial `MASTER_PLAN.md` product and technical
    requirements baseline.
-   Created `AGENTS.md` operating instructions for AI coding agents.
-   Created this `PROJECT_PROGRESS.md` tracker.
-   Recorded unresolved business decisions rather than inventing
    financial/privacy rules.
-   No application implementation, test suite, or production deployment
    is claimed by this documentation update.

------------------------------------------------------------------------

## 9. Next actions

1.  Inspect the actual repository and complete Section 6.
2.  Resolve P0 open decisions, especially credit pricing/refunds and
    guardian contact disclosure.
3.  Create requirements user stories, acceptance criteria, and
    authorization matrix.
4.  Confirm hosting, database, private storage, and wildcard subdomain
    feasibility.
5.  Approve architecture and database design before implementing the
    wallet.
6.  Begin implementation in small, testable vertical slices.

------------------------------------------------------------------------

## 10. Update template

Copy this block after each meaningful task:

``` markdown
### YYYY-MM-DD — Short task title

- **Phase:**
- **Status before:**
- **Status after:**
- **Implemented:**
- **Files changed:**
- **Tests/checks run:**
- **Results:**
- **Security/privacy notes:**
- **Known limitations/blockers:**
- **Next action:**
```
