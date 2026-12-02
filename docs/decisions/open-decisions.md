# TuitionRaj — Open Product and Technical Decisions

> Owner: Product owner unless reassigned. No value below is approved by this register. Record decision, rationale, date, and affected documents when resolved.

| ID | Decision required | Current status | Blocks / affected work |
|---|---|---|---|
| D-001 | Credit package amounts and prices | OPEN | Wallet/top-up UI and implementation |
| D-002 | Credit cost per tuition application | OPEN | Application review and charging |
| D-003 | Reserve vs immediate debit model | OPEN | Wallet ledger and application transaction |
| D-004 | Refund/release rules by cancellation/rejection/expiry outcome | OPEN | Wallet, application state transitions |
| D-005 | Exact state permitting guardian phone/address disclosure | OPEN | Tutor detail/application screens and authorization |
| D-006 | Guardian phone verification method and accepted tutor account verification policy | PARTIALLY DECIDED | Guardian phone is required; request can be submitted without OTP and the admin verifies/follows up by phone. Tutor account verification policy remains open. |
| D-007 | Required tutor verification evidence | OPEN | Verification UI and data model |
| D-008 | Verification evidence retention/deletion period and process | OPEN | Private storage, privacy policy, operations |
| D-009 | Tutor portfolio/subdomains priority (P0/P1), hosting and public field scope | OPEN | Route architecture and portfolio scope |
| D-010 | AI/voice assistant priority (P0/P1) | OPEN | Guardian request UX and provider integration |
| D-011 | SMS/email/notification provider, channel, and budget | OPEN | Future OTP and notifications. Initial guardian confirmation is on-screen with a reference; admin follow-up is by phone. |
| D-012 | Full admin permission matrix and payment approval permissions | PARTIALLY DECIDED | Request inbox access is limited to admins granted `REQUEST_REVIEW`; MFA is mandatory for this access. Remaining admin/payment permissions and whether all admin roles require MFA remain open. |
| D-013 | Hosting, database, private storage providers, and operating budget | PARTIALLY DECIDED | Local PostgreSQL for development is approved; production hosting/database/storage provider and budget remain open |
| D-014 | Public tutor reviews in V1.0 | OPEN | Data model, moderation, public UI |
| D-015 | Guardian request edit/cancel policy | OPEN | Support and request management UX |
| D-016 | Legal/privacy policy, complaint contact, retention obligations | OPEN | Public policies, support, production launch |
| D-017 | Source-of-truth conflict: PROJECT_SPEC says subdomain for every verified tutor, AI-first request, automatic refund and contact after shortlisted; MASTER_PLAN marks subdomain/AI optional and these policies TBD | CONFLICT | Do not implement the conflicting behaviors until product owner confirms precedence/updates MASTER_PLAN |

## Recorded decisions

### D-006 — Guardian phone number and follow-up

- **Owner:** Product owner
- **Date:** 2026-12-02
- **Approved choice:** A Guardian cannot submit a tuition request without providing a phone number. An admin will contact that Guardian one-to-one about the request.
- **Rationale:** The admin needs a direct channel to discuss the submitted tuition request.
- **Approved choice:** No OTP is required for initial submission; admin follows up by phone and can verify the number in that conversation.
- **Still unresolved:** Contact timing/SLA and safe handling/retention remain to be specified before production. Tutor account verification policy remains open.
- **Affected documents:** `MASTER_PLAN.md` (requires owner-approved product update), `PROJECT_PROGRESS.md`, `docs/requirements/user-stories.md`, `docs/architecture/system-overview.md`.

### D-011 — Guardian request confirmation

- **Owner:** Product owner
- **Date:** 2026-12-02
- **Approved choice:** Show a confirmation and request reference on screen; admin will contact the Guardian by phone. No SMS/email is required for this first flow.
- **Still unresolved:** Future notification providers and budget.

### D-013 — Development database

- **Owner:** Product owner
- **Date:** 2026-12-02
- **Approved choice:** Use local PostgreSQL for development. Decide production hosting/database/storage later.
- **Still unresolved:** Local PostgreSQL installation/availability and production provider/budget.

### D-013 — Local PostgreSQL availability

- **Owner:** Product owner
- **Date:** 2026-12-02
- **Evidence:** Local Windows service `postgresql-x64-18` is installed and running.
- **Still unresolved:** Development database name/user/password configuration must be provided locally through an ignored environment file; no credentials are present in project docs and none will be fabricated.

### D-012 — Guardian request inbox access

- **Owner:** Product owner
- **Date:** 2026-12-02
- **Approved choice:** Only an admin explicitly granted the `REQUEST_REVIEW` permission may access the Guardian request inbox and phone number. MFA is mandatory for that access.
- **Required controls:** Enforce permission server-side on every request; audit private request/contact access and moderation actions; do not rely on hidden UI controls.
- **Still unresolved:** Full admin permission matrix, finance permissions/separation of duties, and MFA requirements for other admin roles.

### First-slice operational choices

- **D-006:** Guardian phone is required. OTP is not required before submission; the admin calls to follow up and can verify the number during that conversation.
- **D-011:** Show a confirmation and reference on screen. No SMS/email is required for this flow; the admin calls the Guardian.
- **D-013:** Use the running local PostgreSQL 18 service during development. No production provider is selected.
- **D-012:** Only admins explicitly granted `REQUEST_REVIEW` can view request/phone data. MFA is required, and private-data access must be audited.

## Decision log template

For each decision, record:

- ID and decision:
- Owner:
- Date:
- Approved choice:
- Rationale:
- Affected requirements/docs:
- Follow-up or migration impact:
