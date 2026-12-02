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
  Product stage           MVP implementation / first vertical slice
  Launch market           Rajshahi, Bangladesh
  Target release          TBD
  Current phase           Phase 3–5 --- Guardian request vertical slice
  Overall status          First vertical slice implemented and running locally; full MVP incomplete
  Production deployment   Not confirmed
  Database                Local PostgreSQL 18 at localhost:5433; initial migration applied
  Framework               Next.js 16.4.6 App Router / TypeScript 5.9.3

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
  0                 Repository and    COMPLETE*         Audit recorded in
                    environment audit                   `docs/architecture/
                                                        repository-audit.md`;
                                                        npm version first
                                                        blocked by sandbox;
                                                        later verified as
                                                        npm 10.8.2 with
                                                        elevated execution

  1                 Requirements and  IN PROGRESS       Stories/acceptance
                    open decisions                      criteria and decision
                                                        register documented;
                                                        product-owner choices
                                                        remain open

  2                 Architecture and  IN PROGRESS       Approved UI/UX
                    UX                                  direction, tokens,
                                                        component inventory,
                                                        homepage layout, and
                                                        Guardian/Tutor core
                                                        flows and screen map
                                                        recorded in
                                                        `docs/design/ui-ux-plan.md`;
                                                        route map and initial
                                                        authorization matrix
                                                        documented; decision-
                                                        dependent flows remain
                                                        blocked

  3                 Database          IN PROGRESS       Guardian/admin
                    foundation                          Prisma schema and
                                                        reviewed initial SQL
                                                        migration applied to
                                                        local dev database;
                                                        broader V1 schema
                                                        remains

  4                 Authentication    IN PROGRESS       Auth.js credentials,
                    and authorization                   TOTP MFA, first-admin
                                                        setup, and
                                                        REQUEST_REVIEW server
                                                        permission checks
                                                        implemented; tutor auth
                                                        remains

  5                 Tutor and         IN PROGRESS       Guardian request UI,
                    guardian core                       validation, storage,
                    flows                               reference, and admin
                                                        follow-up inbox coded;
                                                        end-to-end submit not
                                                        manually verified;
                                                        tutor flows remain

  6                 Wallet and manual BLOCKED           Credit price,
                    payment                             reserve/capture,
                                                        refund policy must
                                                        be approved

  7                 Admin and         IN PROGRESS       Request-review inbox,
                    notifications                       MFA gate and audit
                                                        events implemented;
                                                        broader permissions
                                                        and notifications TBD

  8                 Portfolio and     PLANNED           Confirm P0/P1 and
                    subdomains                          hosting wildcard
                                                        DNS/TLS feasibility

  9                 Security,         NOT STARTED       Requires
                    performance,                        implemented
                    release                             application and
                                                        staging environment
  -------------------------------------------------------------------------

------------------------------------------------------------------------

*Phase 0 audit is complete to the extent possible in this workspace; see limitations in the audit report.

### 2026-12-02 — First vertical slice approved; implementation started

- **Phase:** 2–5 — Architecture/UX and Guardian request core flow
- **Status before:** Requirements and planning baseline documented; no source code or package setup
- **Status after:** Owner approved Guardian phone/follow-up/confirmation policies, local PostgreSQL development, Auth.js + TOTP MFA, and `REQUEST_REVIEW`-only admin access. First slice is implemented locally; full marketplace remains incomplete.
- **Implemented:** Next.js/TypeScript app foundation, Bengali homepage/request/review/confirmation, server validation, idempotency, random reference, HMAC-hashed-IP database rate limit, first-admin TOTP enrollment, MFA login, permission-checked request inbox, private-field access/contact audit events, and local PostgreSQL schema/migration.
- **Files changed:** App foundation files, `package.json`/lockfile, `.env.example`, Prisma schema/config, Bengali UI and Guardian request modules, README, technology and planning docs.
- **Tests/checks run:** `npm run db:generate` — passed; `npm exec prisma -- migrate diff ... --script` — generated initial SQL, reviewed; `npm run db:deploy` — applied to local `tuitionraj_dev`; `npm run typecheck` — passed; `npm run lint` — passed; `npm run build` — passed; local GET smoke checks for `/`, `/tuition/request`, and `/admin/setup` — HTTP 200. No automated tests run.
- **Results:** Dev server is running at `http://127.0.0.1:3000`. No Guardian request was submitted during verification. Admin account still needs owner enrollment through `/admin/setup`.
- **Security/privacy notes:** Phone is required and stays private; public confirmation shows only a random reference; only a DB-confirmed, MFA-authenticated admin with `REQUEST_REVIEW` may read contact data; access/call actions are audited; TOTP secrets are AES-256-GCM encrypted; one-time setup code and local credentials are ignored by Git.
- **Known limitations/blockers:** `PROJECT_SPEC.md` conflicts remain subordinate to `MASTER_PLAN.md`; tutor flows, moderation/publishing, post-submission status communication, wallet decisions, retention/support policy, production hosting, and full release verification are incomplete. npm audit still reports high findings through Prisma CLI's `@prisma/config` → `effect` dependency; reviewed as tooling path, to resolve before production.
- **Next action:** Review the live local UI and complete admin enrollment; then continue the next approved vertical slice (tutor registration/profile or request moderation). Push is handled separately from production deployment.

### 2026-12-02 — Pre-implementation planning and audit baseline

- **Phase:** 0–2 — Repository audit, requirements, architecture/UX
- **Status before:** UI/UX visual plan and Guardian/Tutor flow outline documented; audit and route authorization baseline incomplete
- **Status after:** Audit report, V1.0 user stories/acceptance criteria, open decision register, route map, module/data-flow outline, and initial authorization matrix documented. No application implementation exists.
- **Implemented:** Documentation deliverables only; listed what is ready for a first vertical slice and which product decisions block dependent work.
- **Files changed:** `docs/architecture/repository-audit.md`, `docs/architecture/system-overview.md`, `docs/requirements/user-stories.md`, `docs/decisions/open-decisions.md`, `PROJECT_PROGRESS.md`
- **Tests/checks run:** `Get-ChildItem -Force` and `rg --files` inspected workspace; `node --version` returned `v20.20.2`; `npm --version` failed with sandbox `EPERM`; `git status --short` and `git log -1 --oneline` blocked by Git dubious-ownership check. No package manifest or application commands found, so no lint/typecheck/tests/build were available.
- **Results:** Planning/audit docs created. Git configuration was not changed. No application code or dependency installation performed.
- **Security/privacy notes:** Authorization matrix sets deny-by-default on guardian private fields and verification evidence; protects owner-scoped tutor data and requires explicit audited admin permissions.
- **Known limitations/blockers:** Financial policies, guardian contact disclosure, phone verification, verification evidence/retention, admin permissions, notification/provider, hosting/storage, portfolio, AI, reviews, and request edit/cancel decisions remain open. `PROJECT_SPEC.md` conflicts with `MASTER_PLAN.md`; master plan remains authoritative.
- **Next action:** Guardian request policies and request-review admin permission/MFA are approved. Confirm local PostgreSQL is available in the execution environment, then start the Guardian request vertical slice using the implementation plan.

### 2026-12-02 — Guardian phone and admin follow-up decision

- **Phase:** 1 — Requirements and open decisions
- **Status before:** Guardian phone requirement and follow-up workflow unresolved
- **Status after:** Phone required; no OTP at submission; admin calls for follow-up/phone verification; on-screen reference confirmation; local PostgreSQL approved for development; request inbox is restricted to `REQUEST_REVIEW` admins with mandatory MFA.
- **Implemented:** Recorded product-owner decisions in requirements, decision register, route map, authorization matrix, and progress tracker.
- **Files changed:** `docs/decisions/open-decisions.md`, `docs/requirements/user-stories.md`, `docs/architecture/system-overview.md`, `PROJECT_PROGRESS.md`
- **Tests/checks run:** None; documentation-only decision update.
- **Results:** Updated planning docs; no application code written.
- **Security/privacy notes:** Phone is explicitly treated as private request data; only authorized admins may access it for follow-up.
- **Known limitations/blockers:** Local PostgreSQL availability must be checked. Production hosting/provider, contact timing/SLA, and retention remain open but do not block a local development slice. Full admin permissions remain open outside request review.
- **Next action:** Check local PostgreSQL availability, then start implementation with the approved vertical-slice plan.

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

### 2026-12-02 — Guardian and Tutor flow planning

- **Phase:** 2 — Architecture and UX
- **Status before:** Approved visual direction and homepage plan documented
- **Status after:** Guardian and Tutor core flows and screen map documented; broader Phase 2 remains in progress
- **Implemented:** Added screen-by-screen planning for guest guardian request submission and tutor registration, verification, opportunity browsing, application, and status tracking. Added responsive behavior and screen states.
- **Files changed:** `docs/design/ui-ux-plan.md`, `PROJECT_PROGRESS.md`
- **Tests/checks run:** No tests run; documentation-only task.
- **Results:** Planning document updated. No application code was written.
- **Security/privacy notes:** Keeps guardian contact and exact address hidden from public opportunity views; separates tutor public profile fields from private account and verification data; defers contact disclosure and credit-affecting UI details to approved policies.
- **Known limitations/blockers:** Credit/refund rules, guardian contact disclosure, phone verification, verification evidence/retention, guardian edit/cancel, and admin permissions remain unresolved.
- **Next action:** Define the route map and authorization matrix, identifying where unresolved decisions block final screen behavior.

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
