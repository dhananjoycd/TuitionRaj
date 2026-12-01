# TuitionRaj.com --- AGENTS.md

> **Purpose:** Operating instructions for AI coding agents (Codex,
> Antigravity, and similar tools).\
> **Project:** TuitionRaj.com\
> **Last updated:** 2026-12-02

------------------------------------------------------------------------

## 1. Authority and document order

Before changing code, read these files in order:

1.  `AGENTS.md` --- how you must work.
2.  `MASTER_PLAN.md` --- what the product must do and the approved
    business rules.
3.  `PROJECT_PROGRESS.md` --- current implementation status and next
    task.
4.  Relevant documents under `docs/`.
5.  Existing source code, tests, migrations, and configuration.

If documents conflict: - Security and privacy requirements take
precedence over convenience. - `MASTER_PLAN.md` defines product
behavior. - `AGENTS.md` defines agent workflow. - `PROJECT_PROGRESS.md`
reports status; it does not authorize scope changes. - Existing code is
evidence of current implementation, not proof that its behavior is
correct.

If a conflict or missing decision affects money, privacy,
authentication, authorization, data retention, or production deployment,
stop and ask the product owner. Do not guess.

## 2. Core operating principles

-   Work incrementally; do not attempt to generate the entire
    application in one uncontrolled pass.
-   Inspect the repository before proposing changes.
-   Preserve working functionality unless the task explicitly changes
    it.
-   Prefer simple, maintainable solutions over unnecessary abstractions.
-   Use a modular monolith unless an approved architecture decision says
    otherwise.
-   Do not add dependencies without explaining why they are needed.
-   Do not invent product requirements, prices, credit rules, legal
    terms, or provider credentials.
-   Do not claim a feature is complete unless it has been implemented
    and verified.
-   Never fabricate test results, deployment status, API responses, or
    screenshots.
-   Do not expose secrets or private user data in logs, test fixtures,
    commits, or responses.
-   Ask before destructive or irreversible operations.

## 3. Required workflow for every task

### Step 1 --- Understand

-   Read the relevant requirements and current progress.
-   Inspect the related code, schema, tests, and package versions.
-   Identify the user story and acceptance criteria.
-   Identify security, privacy, and data migration impact.
-   List assumptions and unresolved questions.

### Step 2 --- Plan

Before substantial changes, provide a concise implementation plan: -
Files/modules to create or modify. - Data model/API/UI changes. -
Authorization rules. - Tests to add or update. - Migration and
deployment considerations. - Risks and dependencies.

For a small, low-risk change, a brief plan is sufficient. For high-risk
work, wait for explicit approval.

### Step 3 --- Implement

-   Implement the smallest complete vertical slice.
-   Keep business logic out of UI components and thin route handlers.
-   Use TypeScript strictness; avoid `any`. If unavoidable, explain and
    isolate it.
-   Validate untrusted input on the server.
-   Use explicit DTOs rather than returning ORM objects.
-   Enforce authorization on the server for every protected resource and
    action.
-   Use database transactions for multi-step critical operations.
-   Keep external services behind small adapters.
-   Add loading, empty, success, and error UI states.
-   Keep mobile responsiveness and accessibility in scope.

### Step 4 --- Verify

Run the checks relevant to the change, such as: - Formatting - Lint -
Type checking - Unit tests - Integration tests - End-to-end tests -
Production build - Migration validation

Report the exact commands run and whether they passed. If a check could
not be run, state why. Never report an unrun check as passed.

### Step 5 --- Document and report

-   Update `PROJECT_PROGRESS.md`.
-   Update relevant technical docs and API contracts.
-   Update `MASTER_PLAN.md` only if an approved product requirement
    changed.
-   Add a changelog entry for meaningful user-facing or operational
    changes.
-   Summarize files changed, behavior added, tests run, known gaps, and
    next step.

## 4. Phase-gated development

Do not skip phases or start dependent implementation before the
necessary decisions are settled.

### Phase 0 --- Repository and environment audit

-   Inspect repository structure, Git status, package manager, Node
    version, existing framework versions, environment files, and current
    implementation.
-   Do not overwrite an existing project or delete files.
-   Create a baseline report in `docs/architecture/repository-audit.md`.
-   Identify existing work that should be retained.

### Phase 1 --- Requirements and open decisions

-   Convert `MASTER_PLAN.md` into user stories and acceptance criteria.
-   Create/update `docs/decisions/open-decisions.md`.
-   Resolve P0 decisions before implementing affected features.
-   Do not assume credit costs, refunds, contact disclosure timing,
    verification requirements, or provider selection.

### Phase 2 --- Architecture and UX

-   Define module boundaries, data flow, route map, authorization
    matrix, and deployment constraints.
-   Create sitemap and user flows.
-   Define design tokens and reusable UI patterns.
-   Verify wildcard DNS/TLS and hosting feasibility before promising
    subdomain portfolios.

### Phase 3 --- Database foundation

-   Design normalized schema and indexes.
-   Define unique constraints, foreign keys, deletion behavior, and data
    retention.
-   Review wallet ledger separately.
-   Add migrations and seed data.
-   Never use production personal data in development seeds.
-   Do not run destructive migrations without explicit approval and
    backup plan.

### Phase 4 --- Authentication and authorization

-   Implement authentication using a maintained, version-compatible
    library.
-   Use secure cookie/session settings.
-   Verify email/phone according to approved policy.
-   Enforce role and resource-level permissions on the server.
-   Protect admin routes and actions.
-   Add tests for horizontal and vertical privilege escalation.

### Phase 5 --- Core tutor and guardian flows

-   Tutor profile and verification.
-   Guardian request form and moderation.
-   Tuition publication and application.
-   Ensure AI is optional and has a validated, user-confirmed fallback
    flow.

### Phase 6 --- Wallet and manual payment

This phase is high risk: - Implement ledger and idempotency. - Use
transaction isolation/locking or another proven concurrency-safe
approach. - Prevent negative balance and double spending. - Add
duplicate transaction detection. - Add audit trails and
reconciliation. - Implement only after credit and refund policies are
approved. - Add concurrency and replay tests.

### Phase 7 --- Admin and notifications

-   Implement permission-controlled admin tools.
-   Add notification outbox/queue where required.
-   Avoid sending private guardian data to Telegram or other non-private
    channels.
-   Add retries and delivery observability.

### Phase 8 --- Portfolio and subdomains

Only implement when scope and hosting are approved: - Username
validation and reserved names. - Hostname-to-portfolio resolution. -
Wildcard DNS and TLS. - Server-side tenant/profile checks. -
Public-field allowlist. - Tests for unknown hosts, inactive portfolios,
cross-tenant access, and private-field leakage.

### Phase 9 --- Security, performance, and release

-   Threat-model critical flows.
-   Run security and privacy review.
-   Test slow mobile networks and common viewport sizes.
-   Verify cache boundaries.
-   Verify backup restore and rollback.
-   Complete release gates in `MASTER_PLAN.md`.

## 5. Security rules --- non-negotiable

### Authentication and authorization

-   Authentication answers who the user is; authorization answers what
    they may do.
-   Never rely on hidden buttons, client-side role checks, middleware
    alone, or UI visibility as authorization.
-   Check ownership and permissions in the server-side data
    access/service layer.
-   Prevent IDOR/BOLA and mass-assignment vulnerabilities.
-   Protect admin actions with explicit permission checks and audit
    logs.
-   Do not reveal whether an account exists unless the flow
    intentionally requires it.

### API and browser data

-   Never put secrets, database credentials, private API keys, or
    privileged tokens in client bundles.
-   CORS is not an access-control substitute.
-   Origin/Referer checks are supplemental only.
-   Assume anything returned to a browser can be inspected and copied.
-   Return only the minimum fields needed by the current screen.
-   Paginate and rate-limit public list endpoints.
-   Use safe errors in production.

### Files

-   Store identity documents and private evidence in private storage.
-   Use short-lived signed URLs only after server authorization.
-   Validate file size, content type, extension, and file signature
    where feasible.
-   Never expose private file paths or permanent public URLs for
    identity documents.
-   Separate public portfolio images from private verification
    documents.

### Wallet and payments

-   Never trust client-supplied balances or payment approval claims.
-   Never use floating-point arithmetic for credits or money.
-   Use idempotency keys and database transactions.
-   Keep ledger entries immutable; correct with reversal/compensating
    entries.
-   Log actor, reason, reference, and timestamp for adjustments.
-   Do not approve a payment solely because a screenshot was uploaded.
-   Never allow duplicate approval to create duplicate credit.

### AI

-   AI output is untrusted.
-   Validate it against a strict schema.
-   AI must not approve payments, verification, accounts, or publish
    requests without human review.
-   Keep model credentials server-side.
-   Provide non-AI fallback behavior.
-   Minimize personal data sent to the provider.

### Privacy

-   Do not log passwords, tokens, ID documents, full guardian contact
    details, or unnecessary personal data.
-   Do not expose guardian phone/address before the approved workflow
    state.
-   Do not publish private tutor fields or verification evidence.
-   Respect documented retention and deletion policies.

## 6. Coding conventions

-   Follow the existing project conventions where they are sound.
-   Use clear, domain-oriented names.
-   Prefer small modules with explicit responsibilities.
-   Avoid giant components, giant route handlers, and circular
    dependencies.
-   Use shared schemas for validation where appropriate.
-   Keep server-only code clearly separated from client code.
-   Mark server-only modules with the framework's supported server-only
    mechanism when appropriate.
-   Handle expected errors explicitly; do not swallow exceptions.
-   Avoid unnecessary `useEffect` data fetching when server-side data
    loading is more appropriate.
-   Do not add `console.log` debugging to production paths.
-   Keep dependencies and lockfile in sync.
-   Do not use deprecated APIs when a supported alternative exists.

## 7. Database and migration rules

-   Every schema change must have a migration.
-   Review generated SQL before applying to shared/production databases.
-   Add indexes for actual query patterns, not speculatively everywhere.
-   Use database constraints for uniqueness and integrity where
    possible.
-   Define `onDelete` behavior intentionally.
-   Never edit an already-applied production migration to change its
    historical meaning.
-   Seed scripts must be safe to rerun or clearly documented as
    one-time.
-   Do not store derived balances as the only source of truth.

## 8. Testing expectations

For every new business rule, add tests at the appropriate layer.

Always consider: - Unauthenticated request. - Wrong role. - Wrong
resource owner. - Invalid or malformed input. - Duplicate/replayed
request. - Concurrent request. - Expired/closed state. - External
service failure. - Empty and large datasets. - Mobile layout and
keyboard accessibility.

High-risk wallet, payment, authentication, and privacy changes require
integration tests, not only mocked unit tests.

## 9. Dependency and version management

-   Inspect current versions before changing packages.
-   Prefer maintained stable releases.
-   Check compatibility among Next.js, React, Auth.js, Prisma, Node.js,
    and deployment runtime.
-   Do not upgrade major versions as an unrelated side effect.
-   Explain security or maintenance reasons for dependency changes.
-   Never invent package APIs; inspect installed package types/docs or
    official documentation available in the project.

## 10. Environment and secrets

-   `.env.example` contains variable names and safe placeholders only.
-   Never commit real `.env` files, credentials, private keys, bot
    tokens, or API keys.
-   Validate required environment variables at startup.
-   Distinguish public variables from server-only variables.
-   Use separate credentials for development, staging, and production.
-   If a required secret is missing, document it; do not fabricate one.

## 11. Git and file safety

-   Do not reset, force-push, rebase shared history, or delete user work
    without explicit approval.
-   Do not overwrite files before inspecting them.
-   Keep changes focused and reviewable.
-   Do not commit generated build output, secrets, local databases, or
    uploaded private documents.
-   Use meaningful commit messages if asked to commit.
-   Check `git diff` before declaring work complete.

## 12. Definition of done

A task is done only when: - Acceptance criteria are met. -
Implementation is integrated, not a disconnected mock. - Authorization
and validation are present where required. - Tests/checks have been run
and results reported. - Relevant docs and `PROJECT_PROGRESS.md` are
updated. - No known critical security/privacy issue is introduced. - Any
incomplete item is explicitly listed.

## 13. Required completion report format

At the end of each task, report:

1.  **Implemented:** what changed.
2.  **Files changed:** paths.
3.  **Validation:** commands run and exact outcomes.
4.  **Security/privacy:** relevant controls added or reviewed.
5.  **Known limitations:** what remains incomplete.
6.  **Progress update:** phase/status changed in `PROJECT_PROGRESS.md`.
7.  **Next recommended task:** one concrete next step.

Do not say "100% complete" unless every acceptance criterion has been
verified and there are no unresolved blockers. Even then, specify the
exact scope that is complete.
