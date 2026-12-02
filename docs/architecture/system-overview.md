# TuitionRaj V1.0 — System and Route Planning

> Planning baseline only. Provider choices and business decisions marked OPEN must be resolved before dependent implementation.

## Proposed module boundaries

Use a modular monolith, with server-side domain services and thin route handlers/UI:

- **Public discovery:** landing page, published tutor/opportunity reads, safe public DTOs.
- **Guardian requests:** guest request validation, spam controls, request state, confirmation.
- **Tutor identity/profile:** authentication adapter, tutor-owned profile, public/private field boundary.
- **Verification:** private evidence metadata/storage adapter, reviewer workflow, audit events.
- **Tuition and applications:** moderation state machine, eligibility checks, application state; wallet calls only after financial decisions are approved.
- **Wallet/payments:** immutable ledger, payment submission/review, idempotency and concurrency controls; blocked by D-001–D-004 and related decisions.
- **Administration:** permission-checked moderation, verification, financial queues, audit view.
- **Notifications:** provider adapter and safe templates; no private guardian data in non-private channels.
- **Portfolio (conditional):** public allowlisted tutor fields and hostname mapping only if D-009 is approved and DNS/TLS feasibility is confirmed.

## Proposed route map

| Route | Audience | Purpose | Access boundary |
|---|---|---|---|
| `/` | Public | Landing page and two primary journeys | Public, no private data |
| `/tuition/request` | Guardian guest | Request form, including required phone number | Guest; server validates and rate-limits; phone is private data |
| `/tuition/request/review` | Guardian guest | Correct and confirm draft | No authentication; avoid sensitive data in URL |
| `/tuition/request/confirmation` | Guardian guest | On-screen safe receipt/reference | Reference handling must not enable enumeration; no SMS/email for initial slice |
| `/tutors` | Public | Tutor discovery if included in approved scope | Public-field allowlist; reviews remain undecided |
| `/tutors/[slug]` | Public | Public tutor profile | Active/published allowlisted fields only |
| `/opportunities` | Public/Tutor | Published opportunity list | No guardian private details; paginated |
| `/opportunities/[id]` | Public/Tutor | Opportunity details | Public-safe fields; no exact address/contact |
| `/auth/register` | Tutor | Account creation | Server validation; approved verification policy |
| `/auth/sign-in` | Tutor/Admin | Sign in | Safe errors, secure session |
| `/tutor` | Tutor | Dashboard | Authenticated tutor; own data only |
| `/tutor/profile` | Tutor | Profile editor and preview | Resource ownership enforced server-side |
| `/tutor/verification` | Tutor | Submit evidence/view status | Own status only; evidence private |
| `/tutor/applications` | Tutor | Own applications and assignments | Owner-only query and actions |
| `/tutor/wallet` | Tutor | Balance, ledger, top-up submissions | Owner-only; blocked pending financial decisions |
| `/admin` | Admin | Operations dashboard | Explicit permission checks and audit |
| `/admin/requests` | Admin | Review/moderate requests | Permission-checked; private fields minimized |
| `/admin/verification` | Admin | Review verification evidence | Explicit permission; access audit |
| `/admin/payments` | Admin | Review top-ups | Finance permission; idempotent action; blocked by decisions |
| `/admin/audit` | Admin | Audit records | Restricted read; sensitive payload minimization |
| `https://[username].tuitionraj.com` | Public | Tutor portfolio | Conditional on D-009 and verified DNS/TLS/tenant checks |

Routes are planning names, not a commitment to framework implementation details.

## Data flow and trust boundaries

1. Browser submits untrusted data to a server route/action.
2. Server validates schema, rate limit, authentication, role, ownership, state, and eligibility as applicable.
3. Domain service performs state changes; critical multi-record changes use a database transaction and idempotency key.
4. Data access returns explicit minimal DTOs; public DTOs use allowlists and exclude private fields by construction.
5. Private evidence stays in private storage; access is authorized server-side and uses short-lived access where supported.
6. Notifications use an adapter and privacy-safe payloads; delivery failure must not silently corrupt core state.

## Authorization matrix (initial)

| Resource/action | Guest | Tutor | Admin |
|---|---|---|---|
| View public landing, published opportunities | Allow | Allow | Allow |
| Submit guardian request | Allow with required phone, rate-limited | Allow as guest flow | Allow only through explicitly defined admin support process |
| View guardian request private fields / one-to-one follow-up | Deny | Deny | Only admin granted `REQUEST_REVIEW`, with MFA; access and follow-up audited |
| View public tutor fields | Allow | Allow | Allow |
| Read/update own tutor profile | Deny | Own resource only | Permission-dependent; sensitive changes audited |
| Read another tutor's private profile | Deny | Deny | Permission-dependent and minimized |
| Submit/read own verification status | Deny | Own status only | Verification permission |
| Read verification evidence | Deny | Own submission only where needed | Explicit evidence-review permission; audit access |
| Browse/apply to opportunity | Browse public fields; cannot apply | Browse; apply only if eligible and policies approved | Manage via explicit moderation permission |
| Read application | Deny | Own application only | Application-management permission |
| View/use wallet | Deny | Own ledger and submissions only | Finance permission; all adjustments audited |
| Approve payment / adjust ledger | Deny | Deny | Explicit finance permission, idempotency, audit; policy blocked |
| View audit log | Deny | Deny | Explicit audit permission |
| Public portfolio | Allow only if portfolio active and D-009 approved | Own preview/manage | Portfolio permission |

Admin is not assumed to be a universal permission. For the Guardian request slice, only an admin granted `REQUEST_REVIEW` may see the request phone; MFA is mandatory and access/actions must be audited. Other admin grants and finance separation of duties remain blocked by D-012.

## Hosting/deployment constraints and unresolved inputs

- Framework: Next.js App Router with TypeScript; local package versions are recorded in `technology-decisions.md`.
- Local database: PostgreSQL 18 service is running; `.env` credentials are still required before connecting/applying migrations. Production provider remains undecided.
- ORM/auth/storage/notification providers in `PROJECT_SPEC.md` are proposals, not confirmed dependency choices.
- Separate development, staging, and production credentials and data.
- Do not place server secrets in client code; validate environment variables at startup.
- Private verification objects need private storage, authorized short-lived reads, retention/deletion controls, and backups.
- Public listing endpoints need pagination and rate controls.
- Subdomains require owner decision, wildcard DNS/TLS and hosting feasibility evidence before promising or building them.
- Production launch requires monitoring, backup restore evidence, rollback plan, and security/privacy review.
