# Technology Decisions — Initial Guardian Request Slice

> Date: 2026-12-02 (Asia/Dhaka)
> Scope: Local development foundation and Guardian request vertical slice. This does not settle production hosting or providers.

| Area | Choice | Rationale / limitation |
|---|---|---|
| Runtime | Node.js 20.20.2 | Existing environment; meets current Next.js installation minimum (20.9) and Prisma 7 local setup floor (20.19). |
| Web framework | Next.js 16.4.6 App Router | Current stable version reported by npm at setup; compatible with installed Node runtime. |
| Language/UI | TypeScript 5.9.3, React 19.3.1, Tailwind CSS 4.3.5 | Strict typing and responsive UI foundation. |
| ORM/database | Prisma ORM 7.10.1 + PostgreSQL adapter, local PostgreSQL 18 service | Owner approved local PostgreSQL development; production provider remains open. Prisma 8 was a release candidate at review time, so use latest GA 7.x. |
| Validation | Zod 4.6.7 | Shared server-side schema validation at the guest request boundary. |
| Authentication | Auth.js `next-auth` 5.0.0-beta.32, Credentials provider | Product owner approved Auth.js + TOTP for REQUEST_REVIEW admin access. Auth.js v5 is still published as beta in the registry checked; keep auth changes isolated and review upgrade path before production. |
| Password/TOTP | bcryptjs 3.0.3; OTPAuth 9.6.0; AES-256-GCM encrypted TOTP secret | Local credentials support and TOTP. Setup requires operator-supplied secrets; no credentials are fabricated. |
| MFA enrollment QR | qrcode 1.5.4 + `@types/qrcode` 1.5.6 | Generates a local TOTP enrollment QR; no external QR service receives the secret. |
| Icons | Lucide React 1.85.0 | Consistent accessible icon set. |
| Bengali font | Hind Siliguri via `next/font/google` | Self-hosted by Next.js at build time; no direct visitor-to-Google font request. |

## Operational notes

- After removing unused `tsx`, `npm audit` reports 3 high findings through `prisma` → `@prisma/config` → `effect@3.20.0` (ReDoS advisory GHSA-7589-6fvf-x4pw). npm suggests downgrading Prisma across a major; no downgrade/override was applied. The effect package is used by Prisma CLI/config tooling, not application request validation. Reassess before production.
- npm also reported an engine warning for transitive `@prisma/streams-local` requiring Node 22 while this workspace runs Node 20.20.2. Confirmed Prisma 7 CLI/client packages target Node 20.19+; revisit Node runtime alignment before deployment.
- Local secrets are held in ignored `.env.local`; only variable names and safe metadata were inspected, never values. `.env.example` contains placeholders only.
- The reviewed create-only migration was applied to the owner-approved local `tuitionraj_dev` database at `localhost:5433`. Production provider remains open.
- Next.js official installation docs list Node 20.9 as the minimum. Prisma's official v7 Next.js setup requires Node 20.19+.
