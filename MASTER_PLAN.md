# TuitionRaj.com --- MASTER_PLAN.md

> **Document role:** Single source of truth for what TuitionRaj V1.0 is
> intended to become.\
> **Status:** Initial baseline --- validate open decisions before
> production release.\
> **Product:** TuitionRaj.com\
> **Primary launch market:** Rajshahi, Bangladesh\
> **Last updated:** 2026-12-02

------------------------------------------------------------------------

## 1. How to use this document

This document defines product scope, user roles, workflows, business
rules, technical direction, security expectations, and acceptance
criteria.

-   Product requirements and business rules belong here.
-   Agent operating rules belong in `AGENTS.md`.
-   Actual implementation status belongs in `PROJECT_PROGRESS.md`.
-   Detailed technical decisions should be recorded under `docs/` and
    linked from this document.
-   If a requirement is unclear, the coding agent must record the
    ambiguity and ask for a decision rather than silently inventing a
    business rule.
-   A requirement marked **TBD** is not approved for production
    implementation.

### Requirement language

-   **MUST:** required for V1.0 acceptance.
-   **SHOULD:** strongly recommended; deviations must be documented.
-   **MAY:** optional or future enhancement.
-   **TBD:** decision required before the related feature is finalized.

------------------------------------------------------------------------

## 2. Product overview

TuitionRaj is a Rajshahi-focused tuition discovery and tutor portfolio
platform. It helps guardians submit tuition requirements and discover
relevant tutors, while tutors create verified profiles, receive suitable
tuition opportunities, and maintain a shareable professional portfolio.

The product combines:

1.  A public tutor discovery and tuition-request experience.
2.  Tutor registration, verification, and profile management.
3.  A controlled tuition application and assignment workflow.
4.  A credit-based tutor application mechanism.
5.  An administrator workspace for moderation, verification, payments,
    and operations.
6.  Public tutor portfolio pages, initially hosted under TuitionRaj
    subdomains.

### Product goals

-   Make it easy for guardians to submit a tuition request without
    creating an account.
-   Help tutors create trustworthy profiles and apply for relevant
    opportunities.
-   Keep guardian contact details and exact addresses private until an
    authorized workflow permits disclosure.
-   Give administrators clear control over tutor verification, tuition
    moderation, payments, and disputes.
-   Launch a reliable, secure, mobile-first product for Rajshahi before
    expanding to other locations.

### Non-goals for V1.0

Unless explicitly approved in a later decision, V1.0 is not:

-   A full online learning/LMS platform.
-   A video-classroom or live-class product.
-   A guaranteed employment or tuition-placement service.
-   A fully automated payment gateway or escrow service.
-   A general nationwide marketplace at launch.
-   A public API platform for third-party developers.
-   A custom-domain reseller.
-   A complex subscription billing platform.

------------------------------------------------------------------------

## 3. Target users and roles

### 3.1 Guardian

A parent, guardian, or student seeking a tutor.

Guardian capabilities: - Submit a tuition requirement using a guided
form or conversational voice/text assistant. - Review a confirmation
summary before submission. - Receive a request reference or confirmation
through the approved communication channel. - Contact the platform for
support or request correction/cancellation.

Guardian V1.0 account policy: - Guardians do not need an account to
submit a request. - The platform must collect only information necessary
to process the request. - A phone number is required to submit a request.
No OTP is required before initial submission; an authorized admin follows
up with the Guardian one-to-one by phone and can verify the number in that
conversation. - Guardian account creation, saved requests, and
self-service dashboards are future enhancements unless separately
approved.

### 3.2 Tutor

A tutor seeking tuition opportunities and a professional online profile.

Tutor capabilities: - Register and sign in. - Create and edit a tutor
profile. - Submit identity/student-ID or other approved verification
evidence. - View verification status and feedback. - Browse published
tuition opportunities. - Apply to eligible opportunities using credits,
where the opportunity is open. - View application and assignment
status. - Manage portfolio content and public profile details. - View
credit balance and transaction history.

Tutor restrictions: - An unverified tutor must not apply to restricted
opportunities. - A tutor must not see guardian private contact details
merely by browsing or applying. - A tutor may see private details only
after the explicitly defined authorization state is reached. - Tutors
must not be able to modify another tutor's profile, applications,
wallet, or files.

### 3.3 Administrator

Administrators operate and moderate the platform.

Admin capabilities: - Review and approve/reject tutor verification. -
Manage tutor accounts and profiles. - Review, publish, pause, close, or
reject tuition requests. - Manage applications and assignments. - Review
manual payment submissions. - Credit or debit accounts only through
audited, permission-controlled operations. - Review reports, abuse
signals, and audit logs. - Manage allowed areas, subjects, settings, and
public content. - Trigger or retry approved notifications and
publication tasks.

Admin access must use explicit permissions. Do not assume every staff
member should have unrestricted access.

### 3.4 Role model

Initial roles: - `ADMIN` - `TUTOR`

Guardian submissions are initially guest-owned requests, not
authenticated user accounts.

The implementation SHOULD support future fine-grained admin permissions
without requiring a complete authorization rewrite.

------------------------------------------------------------------------

## 4. Launch geography and taxonomy

### Initial service area

Rajshahi, Bangladesh.

Initial area suggestions: - Uposhohor - Kazla - Binodpur - Padma
Residential - Bhadra - Laxmipur - Shaheb Bazar - Talaimari - Kadirganj

These are seed suggestions, not an exhaustive or immutable list. Admins
should be able to manage areas.

### Subjects and tuition categories

Subjects, class/grade levels, curriculum, preferred tutor gender (if
legally and operationally appropriate), medium, days, schedule, and
location should be structured data where practical.

Do not hard-code the full taxonomy in frontend components. Use
database-backed or centrally managed configuration for data
administrators need to maintain.

------------------------------------------------------------------------

## 5. V1.0 scope and priority

### P0 --- Required for launch

1.  Public landing page and clear product explanation.
2.  Tutor registration and secure authentication.
3.  Tutor profile creation and editing.
4.  Tutor verification submission and admin review.
5.  Guardian tuition-request submission with text fallback.
6.  Request validation, spam controls, and admin moderation.
7.  Admin-created/published tuition opportunities.
8.  Tutor browsing and eligibility checks.
9.  Credit wallet with auditable transaction ledger.
10. Manual bKash/Nagad payment submission and admin approval.
11. Application workflow with safe credit reservation/capture/release.
12. Privacy controls for guardian contact details and exact addresses.
13. Admin dashboard for core operations.
14. Notifications for important state changes.
15. Responsive, accessible, mobile-first UI.
16. Security, logging, backup, and deployment baseline.

### P1 --- Include only if P0 is stable and schedule permits

-   Tutor public portfolio pages.
-   Tutor subdomain routing such as `username.tuitionraj.com`.
-   Portfolio Open Graph images.
-   Telegram notification for approved public tuition posts.
-   AI-assisted request parsing with human confirmation.
-   Basic tutor reviews after a completed/confirmed tuition, with
    moderation.

### Future versions --- Do not silently pull into V1.0

-   Custom domains for tutors.
-   Subscription plans and recurring billing.
-   Full messaging/chat system.
-   Tutor diary, attendance, and payment tracking.
-   Replacement request workflow.
-   Guardian account/dashboard.
-   Mobile applications.
-   Nationwide expansion.
-   Automated payment gateway integration.
-   Advanced recommendation/matching engine.

The product owner may reprioritize these features, but scope changes
must be recorded in `docs/decisions/`.

------------------------------------------------------------------------

## 6. Core user journeys

### 6.1 Guardian submits a tuition request

1.  Guardian opens the request page.
2.  Guardian chooses guided text entry or voice input, if supported by
    their browser.
3.  The system collects relevant details, for example:
    -   Class/grade and curriculum
    -   Subject(s)
    -   Preferred tutor requirements, if applicable
    -   Area/neighborhood
    -   Schedule and days
    -   Budget or expected fee range
    -   Start date or urgency
    -   Guardian name and contact number
    -   Additional notes
4.  AI assistance, if enabled, converts the input into a structured
    draft.
5.  The UI displays a reviewable summary.
6.  Guardian corrects the summary and explicitly confirms submission.
7.  The backend validates the data and applies spam/rate controls.
8.  The request is stored as `PENDING_REVIEW` (or equivalent).
9.  The guardian receives an on-screen confirmation/reference without
    private request details. For the initial flow, no SMS/email is sent;
    an authorized admin follows up by phone.
10. Admin reviews and either rejects, requests clarification, or
    publishes the opportunity.

**Important:** AI output is untrusted input. It must never directly
publish a tuition, trigger a payment, expose private information, or
bypass validation. Provide a normal text form when speech or AI is
unavailable.

### 6.2 Tutor registration and verification

1.  Tutor registers with an accepted authentication method.
2.  Tutor verifies email and/or phone according to the launch policy.
3.  Tutor completes required profile fields.
4.  Tutor submits verification evidence.
5.  Files are stored privately, not in a public bucket.
6.  Admin reviews the submission.
7.  Admin approves, rejects with a reason, or requests resubmission.
8.  Tutor is notified.
9.  Only eligible, approved tutors receive access to restricted actions.

Verification evidence is sensitive personal data. Define purpose,
access, retention, deletion, and incident procedures before launch. Do
not expose ID documents in public portfolio pages or public APIs.

### 6.3 Tutor applies to a tuition

1.  Verified tutor opens a published, open tuition.
2.  Server checks that the tutor is eligible and the opportunity is
    still open.
3.  UI shows the credit cost and relevant rules before confirmation.
4.  Tutor confirms application.
5.  Server performs an atomic, idempotent credit reservation/debit
    operation.
6.  Application is created with a state such as `APPLIED`.
7.  Admin/guardian selection workflow proceeds.
8.  If application is cancelled or rejected under a refundable rule, the
    reserved credits are released/refunded according to the approved
    policy.
9.  If the application is selected, the assignment workflow proceeds.

Do not rely on client-side balance checks. The server is authoritative.

### 6.4 Manual wallet top-up

1.  Tutor chooses a credit package or enters an allowed top-up amount.
2.  System displays official payment instructions and the correct
    recipient account.
3.  Tutor submits amount, payment channel, sender details as needed, and
    transaction ID.
4.  Submission is stored as `PENDING_REVIEW`.
5.  Admin verifies the transaction independently.
6.  On approval, a ledger credit is created exactly once.
7.  On rejection, the submission is marked rejected with a reason.
8.  Tutor receives a notification.

Controls: - Detect duplicate transaction IDs within the relevant payment
channel/account scope. - Do not trust screenshots alone as proof of
payment. - Do not credit a wallet from a browser callback or unverified
user input. - Record who approved/rejected and when. - Make approval
idempotent to prevent double-crediting.

### 6.5 Tutor portfolio and subdomain

If subdomain portfolios are included in V1.0/P1:

-   Public route example: `username.tuitionraj.com`.
-   Resolve the hostname to an approved, active tutor portfolio.
-   Reserve system names and validate usernames.
-   Middleware may rewrite a hostname to an internal route, but it is
    not an authorization boundary.
-   Server-side data access must verify tenant/profile ownership and
    publication state.
-   Public portfolio output must contain only intentionally public
    fields.
-   Private tutor data, guardian data, verification documents, wallet
    information, and admin notes must never be included.

A public page is public by design. Do not promise that public content
cannot be copied or scraped.

------------------------------------------------------------------------

## 7. Business rules requiring explicit enforcement

1.  A tutor cannot apply unless their account and verification status
    satisfy the eligibility policy.
2.  A tutor cannot apply to a closed, unpublished, expired, or otherwise
    ineligible tuition.
3.  A tutor cannot apply twice to the same tuition unless a documented
    re-application policy permits it.
4.  Wallet operations must be performed on the server in a database
    transaction.
5.  The ledger is the source of truth for wallet history.
6.  Ledger entries must be immutable; corrections use compensating
    entries, not silent edits.
7.  A wallet must not become negative unless a future, explicitly
    approved credit policy supports it.
8.  Payment approval and application charging must be idempotent.
9.  Guardian private contact details and exact address are hidden from
    public users and unauthorized tutors.
10. Define exactly which status permits a tutor to see guardian contact
    details. **TBD:** whether this is after shortlist, selection, or
    assignment confirmation.
11. Admin actions affecting money, identity verification, or
    private-data access must be audited.
12. Public tutor pages show only fields explicitly marked public.
13. Admin bypasses must be permission-checked and audited.
14. Deleting a user must not silently erase financial/audit records that
    must legally or operationally be retained. Define
    anonymization/retention policy.
15. All important state transitions must be validated server-side.

------------------------------------------------------------------------

## 8. State machines

Use explicit enums and transition rules. Do not implement statuses as
arbitrary frontend strings.

### Tutor verification

Suggested states: - `NOT_SUBMITTED` - `PENDING` - `NEEDS_RESUBMISSION` -
`APPROVED` - `REJECTED` - `SUSPENDED`

### Guardian request / tuition

Suggested states: - `PENDING_REVIEW` - `NEEDS_CLARIFICATION` -
`APPROVED` - `PUBLISHED` - `PAUSED` - `FILLED` - `CLOSED` - `REJECTED` -
`CANCELLED` - `EXPIRED`

### Application

Suggested states: - `APPLIED` - `UNDER_REVIEW` - `SHORTLISTED` -
`SELECTED` - `REJECTED` - `WITHDRAWN` - `CANCELLED`

### Assignment

Suggested states: - `PENDING_CONFIRMATION` - `ACTIVE` - `COMPLETED` -
`CANCELLED` - `DISPUTED`

### Payment submission

Suggested states: - `PENDING_REVIEW` - `APPROVED` - `REJECTED` -
`NEEDS_INFORMATION`

### Wallet transaction

Use a ledger model with explicit transaction types, such as: -
`TOP_UP` - `APPLICATION_RESERVE` - `APPLICATION_CAPTURE` -
`APPLICATION_RELEASE` - `REFUND` - `ADMIN_ADJUSTMENT` - `REVERSAL`

Exact accounting representation (single-entry balance ledger vs
double-entry journal) is an architecture decision that must be
documented. For a production wallet, prefer a balanced journal/ledger
design and derive balances from ledger entries or maintain a
transactionally updated balance projection with reconciliation.

### Transition control

For every transition specify: - Allowed previous state(s) - New state -
Authorized actor - Required conditions - Side effects - Notification
event - Audit event - Idempotency behavior

------------------------------------------------------------------------

## 9. Wallet and credit accounting

This is a high-risk business subsystem and must be designed before
implementation.

### Required properties

-   Monetary/credit values use integer minor units or integer credit
    units, never floating-point arithmetic.
-   Each operation has a unique idempotency key.
-   Concurrent applications cannot spend the same credits twice.
-   Database transactions protect balance and ledger changes.
-   The ledger is append-only.
-   A reservation has a defined expiry/release policy.
-   Every debit/credit has a reason and reference to the triggering
    business record.
-   Admin adjustments require a reason and audit entry.
-   Reconciliation detects mismatch between cached balance and ledger.
-   Refund policy is explicit and visible to tutors before they apply.

### Suggested reserve lifecycle

1.  Reserve credits when an eligible application is accepted by the
    server.
2.  Capture or finalize the reserve when the defined business event
    occurs.
3.  Release reserve when the application is cancelled/rejected under
    refundable rules.
4.  If using immediate debit instead of reserve, document the exact
    refund policy and edge cases.

**TBD:** define when credits are consumed permanently, when they are
refundable, expiry rules, package pricing, taxes/fees if any, and
dispute handling. Do not invent these values.

------------------------------------------------------------------------

## 10. AI and voice assistant

AI is an optional assistant, not the system of record.

Requirements: - Call Gemini or another approved provider from the server
only. - Keep API keys in server environment variables. - Send only the
minimum information needed. - Treat model output as untrusted. -
Validate output with a strict schema (for example, Zod). - Handle
malformed output, timeouts, rate limits, and provider outages. - Never
allow the model to set privileged status, approve users, approve
payments, or publish content. - Show a structured review screen and
require guardian confirmation. - Provide a fully functional non-AI form
fallback. - Do not store full voice recordings unless there is a clear,
consented, approved need. - Provide privacy notice and retention policy.

Browser speech recognition support and `bn-BD` locale availability vary.
Voice input must be progressive enhancement, not a requirement for
submitting a request.

------------------------------------------------------------------------

## 11. Notifications and integrations

Potential V1.0/P1 integrations: - Email provider or SMTP for
transactional email. - SMS/OTP provider selected after cost and
Bangladesh delivery testing. - Telegram Bot API for internal/admin
publication alerts. - Cloudinary or Cloudflare R2 for media.

Rules: - All credentials remain server-side. - Notifications are sent
from trusted backend jobs or server actions. - Use an outbox/queue
pattern for important notifications so a database success is not lost if
an external provider is temporarily unavailable. - Retry transient
failures with bounded retries and deduplication. - Do not put guardian
private details in Telegram messages or public channels. - Log delivery
status without logging secrets or unnecessary personal data.

Telegram should initially be treated as an operational notification
channel, not the authoritative database.

------------------------------------------------------------------------

## 12. Technical direction

### Proposed baseline

-   Framework: Next.js App Router, using a currently supported stable
    release compatible with the chosen deployment.
-   Language: TypeScript with strict settings.
-   UI: Tailwind CSS and shadcn/ui (or an equivalent accessible
    component system).
-   Icons: Lucide.
-   Database: PostgreSQL.
-   ORM: Prisma, with migrations committed to version control.
-   Authentication: Auth.js/NextAuth or another maintained solution
    selected after a version compatibility review.
-   Validation: Zod or equivalent schema validation.
-   File storage: private Cloudflare R2 or another private object store
    for sensitive files; public media separated from private documents.
-   AI: Gemini API called only from server-side code.
-   Hosting: deployment platform selected after validating wildcard
    subdomain support, database connectivity, background jobs, and cost.
-   Observability: structured logs and an error-monitoring service.
-   Testing: unit, integration, and end-to-end tests.

Do not pin the project to an obsolete framework version merely because
an early draft mentioned it. At project setup, record exact package
versions and rationale in `docs/architecture/technology-decisions.md`.

### Architecture principles

-   Modular monolith first; avoid premature microservices.
-   Separate domain/business logic from route handlers and UI.
-   Server-side authorization on every protected operation.
-   Database constraints and transactions for critical invariants.
-   Use typed validation at all trust boundaries.
-   Keep external integrations behind adapters.
-   Avoid exposing database models directly as API responses.
-   Prefer server components for data-heavy public pages where
    appropriate.
-   Use client components only where interaction requires them.
-   Add caching only after defining data visibility and invalidation
    rules.

------------------------------------------------------------------------

## 13. Suggested domain model

The following is a conceptual starting point, not a command to create
every table immediately. Review and normalize it during database design.

Core: - `User` - `TutorProfile` - `TutorVerification` -
`GuardianRequest` - `Tuition` - `TuitionApplication` -
`TuitionAssignment` - `Area` - `Subject` - `ClassLevel` or equivalent
taxonomy

Wallet and payment: - `WalletAccount` - `WalletJournal` /
`WalletTransaction` - `WalletEntry` (if using double-entry) -
`CreditPackage` - `PaymentSubmission` - `PaymentProviderAccount` or
payment-instruction configuration

Portfolio: - `Portfolio` - `PortfolioProject` or portfolio sections -
`PortfolioDomain` only if custom domains are later approved

Operations: - `Notification` - `OutboxEvent` - `AdminAuditLog` -
`SystemSetting` - `FileAsset` - `AbuseReport` or moderation record

Future-only candidates: - `Review` - `Message` - `TuitionDiary` -
`ReplacementRequest` - `Subscription`

Do not create speculative tables without a confirmed V1.0 use case.
Define relations, indexes, unique constraints, deletion behavior, and
tenant boundaries in `docs/database/`.

------------------------------------------------------------------------

## 14. API and data access requirements

-   All request payloads are validated on the server.
-   All protected endpoints/actions authenticate the caller and
    authorize the specific resource.
-   Use DTOs/response schemas; never return ORM records wholesale.
-   Use pagination and bounded query sizes for lists.
-   Apply rate limits to login, OTP, guardian requests, AI endpoints,
    uploads, and payment submission.
-   Use CSRF protections appropriate to the authentication/session
    architecture.
-   CORS is not authentication and does not prevent scraping of public
    data.
-   Origin/Referer checks may be supplemental controls but must not
    replace authentication/authorization.
-   Do not expose secrets, internal IDs where unnecessary, private
    contact details, ID documents, admin notes, or wallet internals.
-   Avoid mass assignment: explicitly allow fields a user can change.
-   Use safe error messages; do not leak stack traces or database
    details in production.
-   Record API contracts in `docs/api/`.

**Reality check:** If data is sent to a browser, a determined user can
inspect or copy it. The security objective is to keep private data and
privileged operations server-side and disclose only the minimum public
data required.

------------------------------------------------------------------------

## 15. Security and privacy baseline

Before production launch, complete a threat review and security
checklist.

### Authentication and authorization

-   Secure password hashing if passwords are used.
-   Email/phone verification policy.
-   Secure, HttpOnly, SameSite cookies; Secure in production.
-   Session rotation and revocation strategy.
-   Role and resource-level authorization.
-   Admin MFA SHOULD be enabled.
-   Protect account recovery and login against abuse.

### Data protection

-   Private database; no direct browser database credentials.
-   Private object storage for identity documents.
-   Short-lived signed download URLs after authorization.
-   Validate upload MIME type, size, extension, and actual file
    signature where possible.
-   Malware scanning where feasible.
-   Encrypt transport with HTTPS.
-   Minimize personal data collection.
-   Define retention, deletion, export, and incident-response
    procedures.
-   Never commit `.env` or secrets.

### Application security

-   Rate limiting and abuse protection.
-   Secure headers and a tested Content Security Policy.
-   Output encoding and safe rendering of user content.
-   Parameterized database access through ORM/query APIs.
-   Prevent IDOR/BOLA by checking ownership and permissions on every
    resource.
-   Prevent SSRF if any feature fetches user-supplied URLs.
-   Validate redirects and uploaded file access.
-   Protect against brute force, enumeration, spam, and duplicate
    submissions.
-   Audit sensitive admin actions.

### Operational security

-   Separate development, staging, and production environments.
-   Least-privilege credentials.
-   Automated backups and tested restore procedure.
-   Dependency and secret scanning.
-   Error monitoring without sensitive payloads.
-   Incident response contact/process.
-   Admin access review.

------------------------------------------------------------------------

## 16. UX, accessibility, and performance

-   Mobile-first layouts; test on common Android screen sizes and slow
    networks.
-   Bengali-first copy where the target user benefits; provide clear
    English labels where needed.
-   Clear loading, empty, success, validation, and error states.
-   Avoid multi-step forms unless they reduce complexity.
-   Save drafts where appropriate, but do not retain sensitive data
    unnecessarily.
-   Use accessible labels, keyboard navigation, focus states, and
    sufficient contrast.
-   Optimize images and fonts; use responsive image sizes.
-   Avoid shipping large client bundles unnecessarily.
-   Use pagination or incremental loading for long lists.
-   Define performance budgets and measure Core Web Vitals on real
    deployments.
-   Do not cache private or user-specific responses in shared caches.
-   Public portfolio pages may be cached with explicit invalidation
    rules.

------------------------------------------------------------------------

## 17. SEO and public portfolio rules

-   Public pages need meaningful titles, descriptions, canonical URLs,
    and social metadata.
-   Generate OG images only from public, approved fields.
-   Avoid publishing a tutor's phone, exact home address, identity
    document, or private notes by default.
-   Prevent indexing of admin, dashboard, verification, and private
    request pages.
-   Validate username uniqueness and reserved words.
-   Use canonical hostname rules and redirect aliases consistently.
-   Ensure a tutor can disable/unpublish their portfolio according to
    policy.

------------------------------------------------------------------------

## 18. Admin operations and auditability

Admin workspace should make it clear: - What requires review. - What has
been approved/rejected. - Who performed each sensitive action. - When a
state changed. - Why a decision was made. - Whether an
integration/notification failed.

Audit at minimum: - Tutor verification decisions. - Tuition publication
and status changes. - Payment approvals/rejections. - Wallet adjustments
and reversals. - Access to sensitive documents where practical. -
Role/permission changes. - Account suspension and reinstatement.

Do not store passwords, tokens, full payment credentials, or unnecessary
sensitive content in logs.

------------------------------------------------------------------------

## 19. Testing and quality gates

Required before launch:

### Unit tests

-   Validation schemas.
-   Business rules and state transitions.
-   Credit calculation and refund policy.
-   Permission checks.

### Integration tests

-   Authentication and authorization.
-   Tutor verification workflow.
-   Guardian request submission.
-   Tuition publication and application.
-   Wallet ledger and payment approval.
-   Private file authorization.
-   Notification outbox and retry behavior.

### End-to-end tests

-   Guardian submits a request on mobile.
-   Admin reviews and publishes a request.
-   Tutor registers, verifies, and applies.
-   Tutor submits top-up; admin approves; balance updates once.
-   Duplicate payment approval does not double-credit.
-   Concurrent application attempts cannot overspend.
-   Unauthorized tutor cannot access another tutor's data.
-   Public portfolio does not reveal private data.

### Release gates

-   TypeScript check passes.
-   Lint passes.
-   Unit/integration/E2E tests pass at agreed coverage.
-   Production build succeeds.
-   Database migration reviewed and tested.
-   Backup and restore process verified.
-   Security checklist signed off.
-   No unresolved critical/high vulnerabilities.
-   Rollback plan documented.

------------------------------------------------------------------------

## 20. Deployment and environments

Required environments: - Local development - Staging/preview -
Production

Deployment requirements: - Environment variables documented in
`.env.example` with placeholders only. - Production secrets stored in
deployment secret manager. - Database migrations run through a
controlled release step. - No destructive migration without backup,
review, and explicit approval. - Health check endpoint must not expose
secrets. - Background tasks and scheduled jobs must be observable. - DNS
and wildcard TLS must be verified before enabling tutor subdomains. -
Backups and restore drills must be documented. - Deployment and rollback
steps belong in `docs/deployment/`.

------------------------------------------------------------------------

## 21. Analytics and success measures

Track privacy-conscious product metrics: - Number of valid guardian
requests. - Request completion and abandonment rate. - Time from
submission to admin review. - Number of verified active tutors. -
Applications per published tuition. - Successful tutor-guardian
matches/assignments. - Payment review turnaround time. - Refund/dispute
rate. - Error rate and page performance.

Do not collect analytics fields that are unnecessary or expose sensitive
personal data. Define event names and retention in `docs/`.

------------------------------------------------------------------------

## 22. Open decisions --- must be resolved

The agent must not invent answers to these:

1.  Exact credit packages, price, and application cost.
2.  Whether credits are reserved or immediately consumed.
3.  Exact refund rules for tutor withdrawal, guardian cancellation,
    admin rejection, expired tuition, and failed assignment.
4.  Exact point in the workflow when guardian phone/address is
    disclosed.
5.  Guardian admin-call timing/SLA and retention policy for the phone
    number collected with a request.
6.  Required tutor verification document(s), retention period, and
    deletion process.
7.  Whether tutor profiles/subdomains are P0 or P1.
8.  Whether AI voice/text assistant is P0 or P1.
9.  Which SMS/email provider is approved and its budget.
10. Who may approve manual payments and whether dual approval is needed.
11. Remaining admin permission matrix, finance permissions, and
    separation of duties. **Decided for request review:** only admins
    granted `REQUEST_REVIEW` may view Guardian requests/phone numbers, and
    MFA is mandatory.
12. Legal/privacy policy requirements and complaint contact.
13. Production hosting/database/private-storage providers, wildcard
    DNS/TLS arrangement, and monthly budget. **Decided for development:**
    use local PostgreSQL.
14. Whether public reviews are in V1.0.
15. Whether guardian can cancel or edit a request without contacting
    support.

Maintain these in `docs/decisions/open-decisions.md` with owner, date,
decision, and rationale.

------------------------------------------------------------------------

## 23. V1.0 acceptance criteria

V1.0 is accepted only when:

-   A guardian can submit a valid request without creating an account.
-   AI/voice failure does not block request submission.
-   Admin can safely review and publish/reject requests.
-   Tutor can register, complete a profile, submit verification, and see
    the outcome.
-   Only eligible tutors can apply to open tuition opportunities.
-   Application charging is atomic and idempotent.
-   Manual top-up approval credits the wallet exactly once.
-   Refund/release paths follow an approved written policy.
-   Guardian private contact information is not exposed to public users
    or unauthorized tutors.
-   Admin actions affecting money, identity, and private records are
    audited.
-   Sensitive files are private and authorization-protected.
-   All key journeys work on mobile.
-   Tests and release gates in Section 19 pass.
-   Backup, restore, monitoring, and rollback procedures exist.
-   All P0 business decisions are resolved and documented.

------------------------------------------------------------------------

## 24. Documentation structure

Recommended project documentation:

``` text
docs/
  requirements/
    user-stories.md
    acceptance-criteria.md
  architecture/
    system-overview.md
    technology-decisions.md
    security-model.md
    tenancy-and-subdomains.md
  database/
    schema-overview.md
    relationships.md
    migrations-and-seeding.md
    wallet-ledger.md
  api/
    api-conventions.md
    endpoint-catalog.md
    authorization-matrix.md
  ui-ux/
    sitemap.md
    design-system.md
    user-flows.md
  operations/
    admin-workflows.md
    notification-events.md
    privacy-and-retention.md
  deployment/
    environments.md
    deployment-runbook.md
    backup-and-restore.md
    rollback.md
  decisions/
    open-decisions.md
    decision-log.md
```

------------------------------------------------------------------------

## 25. Change control

Any change to scope, money flow, privacy, roles, data access, or
security must: 1. Explain the problem and proposed change. 2. Identify
affected workflows, data models, APIs, tests, and documentation. 3.
Record the decision in `docs/decisions/decision-log.md`. 4. Update this
plan if product behavior changes. 5. Update `PROJECT_PROGRESS.md` after
implementation and verification.

No agent may silently change a business rule because a different
implementation is easier.
