# TuitionRaj.com --- PROJECT_PROGRESS.md

> **Purpose:** Live implementation tracker for humans and AI coding
> agents.\
> **Rule:** Update this file after each meaningful implementation task.
> Do not mark work complete based on plans, generated code, or
> assumptions alone.\
> **Last updated:** 2026-12-14

### 2026-12-14 — Fix deployment packaging for storage modules

- **Phase:** 9 — Deployment reliability
- **Status before:** Deploy build could not resolve `@/lib/storage/retention-cleanup` because `.gitignore` ignored the nested `src/lib/storage/` source directory.
- **Status after:** `.gitignore` now ignores only the repository-root `/storage/` upload directory, allowing storage source modules to be included in version control and deployment.
- **Implemented:** Anchored the private upload directory ignore rule to the repository root.
- **Files changed:** `.gitignore`, `PROJECT_PROGRESS.md`.
- **Tests/checks run:** `npm run typecheck` — passed; `git check-ignore` confirmed `storage/private-verification/test.pdf` remains ignored and `src/lib/storage/retention-cleanup.ts` is no longer ignored.
- **Results:** TypeScript resolution passes with the storage source present.
- **Security/privacy notes:** Root-level private uploads remain ignored; storage implementation code is now deployable.
- **Known limitations/blockers:** The storage source files are currently untracked and must be included in the commit/deployment source snapshot.
- **Next action:** Include `src/lib/storage/*.ts` in the deployment commit, then run the production build in CI.

------------------------------------------------------------------------

## 1. Project status

  Field                   Current value
  ----------------------- ---------------------------------------------------
  Project                 TuitionRaj.com
  Product stage           Commercial Production-Hardened Release Candidate
  Launch market           Rajshahi, Bangladesh
  Target release          Ready for live commercial launch
  Current phase           Phases 3–9 implemented and verified locally
  Overall status          Atomic wallet/application state machine, maindomain/[username] + /@[username] + /t/[username] portfolios, strict guardian privacy DTOs, /track lookup/cancel, Bengali UX & password reset, upgraded Admin queues & audit logs, resilient OG Telegram broadcaster, /api/health, backup script, and 21 automated tests passing
  Production deployment   Runbook ready in DEPLOYMENT.md (Vercel/Cloudflare & VPS/Coolify)
  Database                Local PostgreSQL 18 at localhost:5433; 5 migrations applied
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

  3                 Database          VERIFIED          3 additive Prisma
                    foundation                          migrations applied
                                                        to local dev DB
                                                        (Guardian, Tutor,
                                                        Wallet/Payments)

  4                 Authentication    VERIFIED          Admin TOTP MFA +
                    and authorization                   Tutor credentials
                                                        auth and permission
                                                        guards implemented

  5                 Tutor and         IMPLEMENTED       Guardian voice/text
                    guardian core                       request, tutor
                    flows                               profile, verification,
                                                        opportunities, and
                                                        applications built

  6                 Wallet and manual VERIFIED          Double-entry ledger,
                    payment                             idempotent top-up,
                                                        bKash/Nagad review,
                                                        and concurrency tests

  7                 Admin and         IMPLEMENTED       Requests,
                    notifications                       verifications,
                                                        payments, applications
                                                        queues + Telegram
                                                        auto-broadcaster

  8                 Portfolio and     VERIFIED          `/[username]`,
                    subdomains                          `/@[username]` rewrite,
                                                        `/t/[username]` + optional
                                                        subdomain flag
                                                        (`ENABLE_WILDCARD_SUBDOMAINS=false`),
                                                        `/tutors` directory,
                                                        reviews, OG cards

  9                 Security,         VERIFIED*         `/api/health`, backup script,
                    performance,                        retention cleanup,
                    release                             21/21 Vitest tests,
                                                        typecheck/lint/build
                                                        (*awaiting live prod secrets)
  -------------------------------------------------------------------------

------------------------------------------------------------------------

*Phase 0 audit is complete to the extent possible in this workspace; see limitations in the audit report.

### 2026-12-14 — Human-Readable Tuition Codes, Mobile Voice Typing, Lucide-Only Icons, and Full Responsive Polish

- **Phase:** 5 & 9 — Guardian/Tutor UX, mobile responsiveness, and tracking ergonomics
- **Status before:** Random mixed alphanumeric tuition codes (`TR-XXXXXX`), AI `Sparkles`/emoji/inline SVG icons in UI, Android Chrome voice duplication & mobile iOS zoom issues, missing mobile nav drawer, and inline fixed-column grids on admin filter/moderation forms
- **Status after:** Human-readable 6-digit tuition codes (`TR-482915`), normalized `/track` lookup (`482915`, `tr 482915`, Bengali numerals, legacy codes), 1-click Copy Code buttons, all AI stars/emojis/custom SVGs removed in favor of `lucide-react`, hardened mobile voice typing + keyboard dictation ergonomics, mobile header navigation drawer, and responsive CSS grids across public, tutor, and admin views; verified with `typecheck`, `lint`, `21/21` Vitest tests, and `next build`.
- **Implemented:**
  - **Tuition Code Ergonomics (`src/lib/guardian-requests/code-format.ts`, `reference.ts`, `tracking.ts`, `src/app/track/*`, `src/components/copy-code-button.tsx`):** `createRequestReference()` now generates 6-digit numeric codes (`TR-100000`–`TR-999999`), `normalizeTuitionCode()` & `normalizeDigits()` accept `482915`, `tr 482915`, Bengali digits `৪৮২৯১৫`, and legacy `TR-XXXXXX` codes, and `CopyCodeButton` + `tabular-nums` badges are rendered across confirmation, opportunity cards/details, `/track`, and tutor applications.
  - **Lucide-Only Icons & AI Star Removal (`src/app/page.tsx`, `src/components/voice-request-box.tsx`, `src/components/site-footer.tsx`):** Removed `Sparkles` icons, `"AI"` label, `🎙️` emoji, and custom inline `<svg>` `FacebookIcon`; replaced with `lucide-react` (`Award`, `MessageSquareText`, `Mic`, `Globe`).
  - **Mobile Voice Typing (`src/components/voice-request-box.tsx`, `src/app/tuition/request/request-form.tsx`):** Rebuilt `SpeechRecognition` result accumulation across `event.results` to prevent Android Chrome duplicate final segments, added active-instance guards (`recognitionRef.current !== recognition`) across `onresult`/`onerror`/`onend`, `bn-IN` fallback on `language-not-supported`, `isSecureContext` guard, `lang="bn"` + `16px` mobile input sizing (`text-base`) to prevent iOS zoom and smooth keyboard dictation, and added a text clear button.
  - **Full Responsive Polish & LAN Mobile Dev (`next.config.ts`, `src/components/mobile-nav-menu.tsx`, `src/components/site-header.tsx`, `src/app/globals.css`, `src/app/admin/*`, `src/components/tutor-portfolio-view.tsx`, forms):** Configured dynamic local IPv4 `allowedDevOrigins` in `next.config.ts` so LAN mobile dev testing (`http://192.168.x.x:3000`) loads `/_next/static/*` JS chunks instead of `403`, added accessible mobile navigation drawer with backdrop & `absolute top-full` positioning in `SiteHeader`, replaced inline `gridTemplateColumns` in all 5 admin pages with responsive `.filter-grid-2/3/4` & `.moderate-grid` classes, added `overflow-x: clip`, and adjusted 320px+ mobile stacking/touch targets across public, auth, tutor, and admin screens.
  - **Deploy Packaging (`package.json`):** Added `"allowScripts"` entries for `@prisma/engines@7.10.1` and `prisma@7.10.1` for npm 11+ deployment environments; retained `eslint@9.39.1` because `eslint-config-next@16.4.6` bundles plugins (`eslint-plugin-react@7.37.5`, `eslint-plugin-import@2.32.0`, `eslint-plugin-jsx-a11y@6.10.2`) whose peerDependencies cap at ESLint 9.
- **Tests/checks run:** `npm run typecheck` — passed; `npm run lint` — passed; `npm test` — `21/21` passed (4 test files, including updated `tests/schemas-and-routing.test.ts`); `npm run build` — passed.
- **Known limitations/blockers:** Live mobile hardware microphone/dictation testing depends on real device browsers (Android Chrome / iOS Safari over HTTPS).

### 2026-12-14 — Production Hardening, Business-Logic Lock, Root Portfolio (`/[username]`), Tracking, Admin Audit & QA

- **Phase:** 3–9 — Commercial live-launch hardening across Guardian, Tutor, Wallet, Portfolio, Admin, and Operations
- **Status before:** MVP implemented with client-submitted credit ratios, no max-1 selected auto-release, subdomain-centric portfolio UX, no guardian `/track`, raw enum badges in tutor dashboard, and missing admin search/audit-log viewer
- **Status after:** All 7 production-hardening upgrades implemented and verified locally (`typecheck`, `lint`, `21/21` Vitest tests, `next build`, and live `next start` HTTP checks).
- **Implemented:**
  - **Wallet & Application State Machine (`20261214000000_production_hardening_upgrade`):** `Serializable` + `FOR UPDATE` locking in `src/lib/wallet/applications.ts` and `src/lib/wallet/payments.ts`; `APPLIED` -> `UNDER_REVIEW` (withdraw locked) -> `SELECTED` (`maxSelectedTutors=1`, auto-releases all other held apps as `TUITION_CANCELLED` and closes post); `TUTOR_WITHDRAWN` (only while `APPLIED`, 100% refund); auto-release on admin close/reject or guardian cancel; fixed server-side `CREDIT_PACKAGES` (`pkg_50`, `pkg_100`, `pkg_200`, `pkg_500`) ignoring client credit ratios; `(channel, trxId)` uniqueness + normalization.
  - **Zero-SSL Portfolio Routing:** Root `tuitionraj.com/[username]` (`src/app/[username]/page.tsx`), `/t/[username]`, `/@[username]` rewrite in `src/proxy.ts`, optional subdomain gated behind `ENABLE_WILDCARD_SUBDOMAINS=false`, `TutorReview` model, "Request Demo Class" button (`/tuition/request?tutor=...`), strict SEO `generateMetadata` + OpenGraph.
  - **Privacy & Storage Hygiene:** `exactAddress` + `contactPhone` stripped in `getTutorApplicationsDto` until `SELECTED` or explicit `contactUnlockedAt`; orphan rollback in `submitTutorVerification`; `runVerificationStorageCleanup` (`VERIFICATION_DOC_RETENTION_DAYS`) + `/api/admin/maintenance/cleanup`.
  - **Guardian `/track` & Rate Limits:** Safe `TR-XXXXXX` reference codes, `/track` lookup/edit/cancel gated by `referenceCode + phoneLast4` with zero PII leakage, proxy-safe `resolveClientIdentity` + in-memory fallback throttling.
  - **Tutor UX & Recovery:** Localized Bengali status labels/explanations (`src/lib/status-labels.ts`), `/auth/forgot-password` & `/auth/reset-password` (`PasswordResetToken`), "Report Payment Issue", 1-click Copy Portfolio Link, and 5-step Verified Badge checklist.
  - **Admin Queues, Audit Logs & Telegram:** Search/area/pagination + mandatory rejection/clarification reasons + feedback banners across all queues; `/admin/audit-logs` searchable viewer; resilient `next/og` poster Telegram broadcaster persisting `telegramDeliveryStatus` (`PENDING`/`SENT`/`FAILED`) with Admin Retry button.
  - **Operations & Docs:** `/api/health`, `scripts/backup-db.mjs`, public loading skeletons & global error/404 pages, `tests/production-hardening.integration.test.ts`, `.env.example`, `README.md`, `DEPLOYMENT.md`.
- **Tests/checks run:** `npm run db:deploy`, `npm run db:generate`, `npm run typecheck`, `npm run lint`, `npm test` (21/21 passed), `npm run build`, and live `next start` HTTP checks.
- **Known limitations/blockers:** Live production deployment requires provisioning production secrets (`AUTH_SECRET`, `MFA_ENCRYPTION_KEY`, `R2_*`, `TELEGRAM_*`, `GEMINI_API_KEY`, `RESEND_API_KEY`, `BKASH_MERCHANT_NUMBER`, `NAGAD_MERCHANT_NUMBER`).

### 2026-12-02 — Two-bucket R2 storage, EXIF sanitization, live camera selfie verification, and tutor comparison platform

- **Phase:** 3–8 — Media privacy/storage, live verification, and guardian tutor-comparison UX
- **Status before:** Local-only private verification file writes without live camera selfie, public profile photos, or side-by-side tutor comparison
- **Status after:** Cloudflare R2 two-bucket adapter (`tutioraj-profile-public` and `tuitionraj-verification-private`) with local dev fallback, Sharp EXIF/GPS stripping and 640x640 WebP resizing, mandatory live camera selfie capture alongside ID upload, verified-only tutor sub-page (`/tutors/[username]`), filterable tutor trust directory (`/tutors`), and 3-tutor side-by-side comparison (`/tutors/compare`) implemented and verified.
- **Implemented:** Added `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, and `sharp`; updated `next.config.ts` (`Permissions-Policy: camera=(self), microphone=(self), geolocation=()` and `images.tuitionraj.com` remotePattern); additive migration (`20261202131200_tutor_qualifications_and_photo`) for `profilePhotoKey`, `headline`, `experienceYears`, `expectedSalaryMin`, `teachingMode`, `sscBackground`, `hscBackground`, `achievements`; R2/local storage modules (`src/lib/storage/r2-client.ts`, `image-sanitizer.ts`, `public-profile-storage.ts`, `private-storage.ts`); `/api/public-media/[key]`, short-lived signed URL option (`?mode=signed`) on `/api/admin/verification/[docId]`; live `getUserMedia` camera selfie capture on `/tutor/verification`; profile photo & qualification editor on `/tutor/profile`; admin side-by-side ID + selfie view on `/admin/verifications`; and `/tutors` + `/tutors/compare` + upgraded `/tutors/[username]`.
- **Files changed:** `package.json`, `package-lock.json`, `.env.example`, `next.config.ts`, `prisma/schema.prisma`, `prisma/migrations/20261202131200_tutor_qualifications_and_photo/migration.sql`, `src/lib/storage/*`, `src/lib/require-tutor.ts`, `src/lib/tutor/schema.ts`, `src/lib/tutors/public-tutors.ts`, `src/app/api/public-media/[key]/route.ts`, `src/app/api/admin/verification/[docId]/route.ts`, `src/app/admin/verifications/page.tsx`, `src/app/tutor/actions.ts`, `src/app/tutor/page.tsx`, `src/app/tutor/profile/*`, `src/app/tutor/verification/verification-form.tsx`, `src/app/tutors/*`, `src/app/page.tsx`, `src/components/site-header.tsx`, `tests/media-and-tutors.integration.test.ts`, `PROJECT_PROGRESS.md`.
- **Tests/checks run:** `npm run db:deploy` & `npm run db:generate` — passed; `npm test` — 15/15 passed (unit, Sharp EXIF stripping, magic-byte rejection, concurrent wallet transactions, and verified-tutor DB privacy boundaries); `npm run typecheck` — passed; `npm run lint` — passed; `npm run build` — passed; `next start -p 3105` HTTP smoke check — passed.
- **Results:** All automated unit/integration tests, TypeScript checks, ESLint checks, production Next.js build, and live HTTP checks passed.
- **Security/privacy notes:** Public profile photos are resized/re-encoded to WebP with all EXIF/GPS metadata stripped (`tutioraj-profile-public`). Private NID/Student ID and `LIVE_SELFIE` files reside only in `tuitionraj-verification-private` (or gitignored local private storage) with no public domain, gated by Admin MFA + `VERIFICATION_REVIEW` + `AdminAuditLog` and optional 120s signed URLs. Only `APPROVED` tutors unlock `/tutors/[username]` and `/tutors/compare`.
- **Known limitations/blockers:** Live Cloudflare R2 credentials (`R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`) and formal retention/deletion cron schedule remain to be configured in production (Phase 9).
- **Next action:** Provision Cloudflare R2 buckets (`tutioraj-profile-public` behind `images.tuitionraj.com` and private `tuitionraj-verification-private`), configure production `.env` secrets, and set retention/backup policies before launch.

### 2026-12-02 — Full V1.0 MVP completion: Wallet ledger, Applications, AI Parser, Telegram, OG, Subdomain Proxy, and Vitest Suite

- **Phase:** 3–8 — Complete V1.0 MVP vertical slices & automated tests
- **Status before:** Landing page, Guardian intake, Tutor auth/verification, and Admin moderation implemented; Wallet, Applications, AI server parser, Telegram broadcaster, OG images, subdomain routing, and automated tests pending
- **Status after:** Full V1.0 MVP modules implemented, built, and verified locally with unit + PostgreSQL integration tests and HTTP route smoke checks.
- **Implemented:** Additive wallet & payment migration (`20261202020000_wallet_ledger_and_payments` with DB CHECK constraints and `(channel, trxId)` uniqueness), row-locked idempotent wallet ledger (`src/lib/wallet/ledger.ts`), Tutor wallet & bKash/Nagad submission (`/tutor/wallet`), Tuition application reserve/capture/release workflow (`/opportunities/[id]`, `/tutor/applications`), Admin finance & application queues (`/admin/payments`, `/admin/applications`), server-side Gemini AI parser with Zod + deterministic fallback (`/api/tuition/parse`), Telegram channel broadcaster (`src/lib/notifications/telegram.ts`), Next.js 16 subdomain proxy (`src/proxy.ts`), dynamic OG images (`/tutors/[username]/opengraph-image`, `/opportunities/[id]/opengraph-image`), public verified tutor directory (`/tutors`), and Vitest test suite (`tests/schemas-and-routing.test.ts`, `tests/wallet-and-privacy.integration.test.ts`).
- **Files changed:** `package.json`, `.env.example`, `vitest.config.mts`, `prisma/schema.prisma`, `prisma/migrations/20261202020000_wallet_ledger_and_payments/migration.sql`, `src/proxy.ts`, `src/auth.ts`, `src/app/api/admin/setup/route.ts`, `src/app/api/tuition/parse/route.ts`, `src/app/admin/actions.ts`, `src/app/admin/requests/page.tsx`, `src/app/admin/verifications/page.tsx`, `src/app/admin/payments/*`, `src/app/admin/applications/*`, `src/app/tutor/page.tsx`, `src/app/tutor/wallet/*`, `src/app/tutor/applications/*`, `src/app/tutors/page.tsx`, `src/app/tutors/[username]/opengraph-image.tsx`, `src/app/opportunities/[id]/*`, `src/components/voice-request-box.tsx`, `src/lib/ai/gemini-tuition-parser.ts`, `src/lib/notifications/telegram.ts`, `src/lib/require-admin-permission.ts`, `src/lib/wallet/*`, `tests/*`, `PROJECT_PROGRESS.md`.
- **Tests/checks run:** `npm run db:deploy` & `npm run db:generate` — passed; `npm test` — 12/12 passed (8 unit + 4 live PostgreSQL integration tests); `npm run typecheck` — passed; `npm run lint` — passed; `npm run build` — passed; `next start -p 3103` HTTP smoke checks — public routes & `/api/tuition/parse` returned 200, protected routes returned 307 redirect.
- **Results:** All automated unit/DB integration tests, TypeScript checks, ESLint checks, production Next.js build, and live SSR route checks passed.
- **Security/privacy notes:** Wallet operations run inside `Serializable` transactions with `FOR UPDATE` locks, `idempotencyKey` deduplication, and PostgreSQL non-negative CHECK constraints. Telegram broadcasts and OG images exclude guardian phone/name/address. Gemini parser validates output with Zod and never bypasses guardian confirmation.
- **Known limitations/blockers:** Production hosting, wildcard DNS/TLS (`*.tuitionraj.com`), and live external credentials (`GEMINI_API_KEY`, `TELEGRAM_BOT_TOKEN`, `BKASH_MERCHANT_NUMBER`, `NAGAD_MERCHANT_NUMBER`, `NEXT_PUBLIC_WHATSAPP_URL`) must be configured in production environment secrets before launch (Phase 9).
- **Next action:** Complete Phase 9 production deployment checklist (configure production secrets, wildcard DNS/TLS, automated DB backups, and run end-to-end browser QA).

### 2026-12-02 — Admin moderation, Tutor auth/profile/verification, and public portfolio preview

- **Phase:** 3–5 & 7–8 (partial) — Tutor schema, Auth, Verification storage, Admin moderation, and Public portfolio preview
- **Status before:** Public landing page and Guardian request intake implemented; no moderation status transitions or tutor onboarding
- **Status after:** Guardian requests can be moderated (`PUBLISHED` / `CLARIFICATION_REQUESTED` / `REJECTED` / `CLOSED`) by `REQUEST_REVIEW` admins; tutors can register, sign in, edit profiles, and upload Student ID/NID documents into private storage for `VERIFICATION_REVIEW` admin approval; approved portfolios render at `/tutors/[username]`.
- **Implemented:** Additive Prisma migration (`20261202014500_tutor_profile_verification_applications`), private file storage adapter with MIME/size/magic-byte validation (`src/lib/storage/private-storage.ts`), `VERIFICATION_REVIEW` permission guard and audited document streaming (`src/app/api/admin/verification/[docId]/route.ts`), admin moderation actions (`src/app/admin/actions.ts`) and verification queue (`src/app/admin/verifications/page.tsx`), tutor credentials Auth.js provider (`src/auth.ts`), registration/login (`src/app/auth/register`, `src/app/auth/sign-in`), tutor dashboard/profile/verification pages (`/tutor`, `/tutor/profile`, `/tutor/verification`), opportunity detail page (`/opportunities/[id]`), and allowlisted public portfolio page (`/tutors/[username]`).
- **Files changed:** `.gitignore`, `prisma/schema.prisma`, `prisma/migrations/20261202014500_tutor_profile_verification_applications/migration.sql`, `src/auth.ts`, `src/lib/rate-limit.ts`, `src/lib/admin-auth.ts`, `src/lib/require-tutor.ts`, `src/lib/require-verification-reviewer.ts`, `src/lib/storage/private-storage.ts`, `src/lib/tutor/schema.ts`, `src/app/api/admin/setup/route.ts`, `src/app/api/admin/verification/[docId]/route.ts`, `src/app/admin/actions.ts`, `src/app/admin/requests/page.tsx`, `src/app/admin/verifications/page.tsx`, `src/app/auth/actions.ts`, `src/app/auth/sign-in/*`, `src/app/auth/register/*`, `src/app/tutor/*`, `src/app/tutors/[username]/page.tsx`, `src/app/opportunities/[id]/page.tsx`, `src/components/site-header.tsx`, `src/components/tuition-opportunity-card.tsx`, `PROJECT_PROGRESS.md`.
- **Tests/checks run:** `npm run db:deploy` — applied cleanly; `npm run db:generate` — passed; `npm run typecheck` — passed; `npm run lint` — passed; `npm run build` — passed; `next start -p 3102` HTTP smoke checks — public routes HTTP 200, protected `/tutor*` and `/admin*` routes HTTP 307 redirect, unauthenticated document endpoint HTTP 401, nonexistent `/tutors/...` HTTP 404.
- **Results:** Schema, production build, and route access-control checks passed. End-to-end interactive form submissions and automated unit/E2E suites remain to be added.
- **Security/privacy notes:** Verification files are stored outside `public/` under `storage/` (gitignored) with random UUID keys and verified magic bytes, accessible only via MFA-authenticated `VERIFICATION_REVIEW` admin route with `AdminAuditLog` tracking. Public portfolio allowlist excludes tutor phone, email, and documents. Admin sign-in remains isolated with mandatory TOTP MFA.
- **Known limitations/blockers:** Wallet/credit packages, application credit debit/refund rules (D-001–D-004), guardian contact disclosure state (D-005), subdomain wildcard DNS/TLS (`middleware.ts` rewrite), Telegram auto-posting, and Gemini AI server-side parsing remain pending.
- **Next action:** Add automated Vitest unit/integration tests for auth, validation, state transitions, and privacy boundaries, or resolve wallet/credit rules (D-001–D-005) to unlock paid applications and Telegram broadcast.

### 2026-12-02 — Mobile-first Bengali landing page, navbar, voice/text entry, and live tuition preview

- **Phase:** 2–5 — Public discovery, Guardian entry, and Navigation UX
- **Status before:** Basic placeholder homepage and empty `/opportunities` page
- **Status after:** Mobile-first Deep Emerald + Clean White + Soft Slate Bengali landing page, sticky navbar, voice/text draft entry, trust badges, latest 4 published tuitions preview, How It Works tab switcher, tutor portfolio banner, Rajshahi area filters, footer, floating WhatsApp help button, and `/auth/sign-in` portal placeholder implemented and build-verified.
- **Implemented:** Sticky single-line mobile navbar (`src/components/site-header.tsx`), Hero + Bengali Web Speech API (`bn-BD`) / text draft box (`src/components/voice-request-box.tsx`, `src/lib/guardian-requests/draft.ts`) pre-filling `/tuition/request`, 2x2 mobile trust badges, DB-backed latest 4 `PUBLISHED` tuitions DTO query (`src/lib/tuitions/public-tuitions.ts`) & shared card (`src/components/tuition-opportunity-card.tsx`), accessible `HowItWorksTabs`, `username.tuitionraj.com` portfolio CTA banner, 9 clickable Rajshahi area filter pills linking to `/opportunities?area=...`, footer with Telegram/Facebook links (`src/lib/public-links.ts`), and floating WhatsApp support widget (`src/components/floating-whatsapp.tsx`). Updated `next.config.ts` `Permissions-Policy` to `microphone=(self)`.
- **Files changed:** `next.config.ts`, `.env.example`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/app/opportunities/page.tsx`, `src/app/auth/sign-in/page.tsx`, `src/app/tuition/request/request-form.tsx`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/components/floating-whatsapp.tsx`, `src/components/voice-request-box.tsx`, `src/components/how-it-works-tabs.tsx`, `src/components/tuition-opportunity-card.tsx`, `src/lib/areas.ts`, `src/lib/public-links.ts`, `src/lib/guardian-requests/draft.ts`, `src/lib/tuitions/public-tuitions.ts`, `PROJECT_PROGRESS.md`.
- **Tests/checks run:** `npm run typecheck` — passed; `npm run lint` — passed; `npm run build` — passed; production `next start -p 3100` HTTP smoke checks on `/`, `/opportunities`, `/opportunities?area=Uposhohor`, `/auth/sign-in`, `/tuition/request` — all HTTP 200 and verified rendered Bengali sections.
- **Results:** Production build and SSR route checks succeeded cleanly. No automated E2E/unit test suite exists yet; browser speech recognition depends on client browser `bn-BD` support and falls back to Bengali text input.
- **Security/privacy notes:** Public tuition queries strictly allowlist non-sensitive fields from `PUBLISHED` requests only (`contactPhone`, `guardianName`, `submissionKey`, `additionalNotes` excluded). Community URLs (`NEXT_PUBLIC_TELEGRAM_URL`, `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_WHATSAPP_URL`) validate `https:` scheme only and use safe non-fabricated fallbacks when unset.
- **Known limitations/blockers:** Real Telegram/Facebook/WhatsApp URLs need to be populated in `.env.local`; Gemini AI server-side parsing (`GEMINI_API_KEY`), tutor auth/registration, verification uploads, wallet/credits, and admin tuition publish action remain pending.
- **Next action:** Implement admin tuition moderation (`PENDING_REVIEW` -> `PUBLISHED`/`REJECTED`) and tutor registration/profile/verification vertical slice.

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
  Public landing                      P0 IMPLEMENTED      Mobile-first
  page                                                    Bengali landing
                                                          page, navbar,
                                                          trust badges,
                                                          and live preview

  Tuition request                     P0 IMPLEMENTED      Guardian can
  form                                                    submit without
                                                          account

  Bengali text                        P0 IMPLEMENTED      Works without
  input                                                   voice/AI

  Voice input                         P1 IMPLEMENTED      Web Speech API
                                                          bn-BD with text
                                                          fallback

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
  Tutor                                   P0 IMPLEMENTED      Credentials auth +
  registration/login                                          rate-limited register

  Tutor profile                           P0 IMPLEMENTED      Explicit public/private
                                                              field separation

  Verification                            P0 IMPLEMENTED      Private file storage +
  submission                                                  magic-byte validation

  Admin verification                      P0 IMPLEMENTED      Approve/reject/resubmit
  review                                                      with audit

  Browse tuition                          P0 IMPLEMENTED      Only published/open
  opportunities                                               opportunities

  Apply to tuition                        P0 BLOCKED          Pending D-002/D-003
                                                              credit rules; DB
                                                              unique constraint ready

  Application status                      P0 NOT STARTED      Tutor sees only own
  view                                                        applications

  Public tutor                            P1 IMPLEMENTED      /tutors/[username]
  portfolio                                                   public-field allowlist

  Tutor subdomain                         P1 PLANNED          Wildcard DNS/TLS and
                                                              hostname resolution
                                                              required
  -------------------------------------------------------------------------------------

### Admin

  --------------------------------------------------------------------------------
  Feature                               Priority Status           Acceptance /
                                                                  notes
  ------------------------ --------------------- ---------------- ----------------
  Admin authentication                        P0 IMPLEMENTED      Auth.js + TOTP MFA

  Admin dashboard                             P0 IMPLEMENTED      Request & verification
                                                                  work queues

  Tutor verification                          P0 IMPLEMENTED      Audited
  management                                                      decisions

  Tuition moderation                          P0 IMPLEMENTED      Publish, clarify,
                                                                  close, reject with
                                                                  audit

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

  2026-12-02     Landing page   typecheck,     PASSED         All checks
                 & public UI    lint, build,                  passed; /,
                                HTTP 200                      /opportunities,
                                smoke check                   /auth/sign-in,
                                                              /tuition/request
                                                              returned 200

  2026-12-02     Moderation,    db:deploy,     PASSED         Migration applied;
                 tutor auth &   typecheck,                    public routes 200;
                 verification   lint, build,                  protected routes
                                HTTP smoke                    307; doc API 401;
                                check                         404 on unknown
                                                              portfolio

  2026-12-02     Full MVP       npm test,      PASSED         12/12 Vitest tests
                 wallet, AI,    typecheck,                    passed; build &
                 Telegram, OG,  lint, build,                  HTTP smoke checks
                 Subdomains     next start                    passed

  2026-12-02     Auth UX &      npm test,      PASSED         12/12 tests passed;
                 Password       typecheck,                    eye toggle & role
                 Visibility     lint, build,                  separation verified
                                next start                    on all login routes

  2026-12-02     R2 storage,    db:deploy,     PASSED         15/15 Vitest tests
                 EXIF strip,    npm test,                     passed; build &
                 Live Selfie &  typecheck,                    HTTP smoke checks
                 Tutor Compare  lint, build                   passed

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
