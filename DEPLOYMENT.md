# TuitionRaj.com — Production Deployment Guide

This runbook covers commercial live deployment for both **Vercel + Cloudflare** and **VPS + Coolify**, including PostgreSQL migrations, R2 object storage, backups, retention cleanup, and post-deploy verification.

---

## 1. Pre-Deployment Checklist

1. **Secrets & Keys (never reuse dev keys in production):**
   - `AUTH_SECRET`: 64-char random hex (`openssl rand -hex 32`).
   - `MFA_ENCRYPTION_KEY`: Base64-encoded 32-byte key (`openssl rand -base64 32`).
   - `ADMIN_SETUP_TOKEN`: Long random one-time token (remove immediately after provisioning the first admin at `/admin/setup`).
2. **Portfolio Routing (Zero SSL Friction):**
   - Keep `ENABLE_WILDCARD_SUBDOMAINS="false"` so all verified portfolios serve reliably at `https://tuitionraj.com/<username>`, `https://tuitionraj.com/@<username>`, and `https://tuitionraj.com/t/<username>` over standard apex/www TLS.
3. **Wallet & Application Rules:**
   - Set `APPLICATION_CREDIT_COST="20"` (or your approved default per-post credit cost; admins can also override per post when publishing).
   - Set `MAX_SELECTED_TUTORS_PER_TUITION="1"`.
   - Configure official `BKASH_MERCHANT_NUMBER` and `NAGAD_MERCHANT_NUMBER`.
4. **Cloudflare R2 Two-Bucket Storage:**
   - Public bucket: `tutioraj-profile-public` mapped to `https://images.tuitionraj.com` (`R2_PUBLIC_BASE_URL`).
   - Private bucket: `tuitionraj-verification-private` with NO public domain or public access (`R2_SIGNED_URL_TTL_SECONDS="120"`).
   - Configure `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`.

---

## 2. Option A — Vercel + Cloudflare Deployment

1. **Database:** Provision a managed PostgreSQL 16+ database (e.g., Neon, Supabase, or Railway Postgres with SSL enabled).
2. **Vercel Project Settings:**
   - Root Directory: repository root (`client-server` if nested).
   - Build Command: `npm run db:generate && npm run build`
   - Run migrations securely from CI/local release step before traffic cutover:
     ```bash
     npm run db:deploy
     ```
   - Set `AUTH_TRUST_HOST="true"` and `TRUST_PROXY_HEADERS="vercel"` (or `"cloudflare"` if proxied behind Cloudflare Orange Cloud).
3. **Cloudflare DNS & SSL:**
   - Point `tuitionraj.com` and `www.tuitionraj.com` to Vercel (`SSL/TLS` mode: **Full (strict)**).
   - Point `images.tuitionraj.com` custom domain to the `tutioraj-profile-public` R2 bucket.
   - Ensure `cf-connecting-ip` is forwarded if `TRUST_PROXY_HEADERS="cloudflare"`.

---

## 3. Option B — VPS + Coolify Commercial Deployment

1. **Server Prerequisites:** Ubuntu 24.04 LTS VPS (2 vCPU, 4 GB RAM recommended), Docker + Coolify installed, firewall (`ufw`) allowing only `22`, `80`, `443`.
2. **PostgreSQL Service in Coolify:**
   - Create a PostgreSQL 16/18 database service on an internal Docker network (do not expose port `5432` publicly).
   - Enable Coolify scheduled S3/local database backups, or run the included backup script on cron:
     ```bash
     0 3 * * * cd /app && node scripts/backup-db.mjs /var/backups/tuitionraj >> /var/log/tuitionraj-backup.log 2>&1
     ```
3. **Application Service in Coolify:**
   - Build pack: Nixpacks or Dockerfile (`Node 20`, `npm ci`, `npm run db:generate && npm run build`, start `npm run start`).
   - Pre-deploy / post-deploy command: `npx prisma migrate deploy`.
   - Health check path: `/api/health` (expects HTTP `200`, checks DB + env).
   - Set `AUTH_TRUST_HOST="true"` and `TRUST_PROXY_HEADERS="cloudflare"` (if behind Cloudflare) or `"true"` (behind Coolify/Traefik reverse proxy).
   - If using local storage instead of R2 on a single VPS, mount a persistent Docker volume at `/app/storage` (never inside `public/`). R2 is still strongly recommended for durability.

---

## 4. Operational Maintenance & Verification

1. **Automated Verification Document Cleanup:**
   - `VERIFICATION_DOC_RETENTION_DAYS="90"` controls purging expired ID/selfie documents for already-decided (`APPROVED` / `REJECTED`) tutor profiles, alongside orphaned upload cleanup.
   - An authenticated `VERIFICATION_REVIEW` admin can trigger dry-run or live cleanup via `POST /api/admin/maintenance/cleanup?dryRun=true`.
2. **Post-Deploy Smoke Checks:**
   - `GET /api/health` → HTTP `200` with `{ status: "ok", checks: { database: "ok", env: "ok" } }`.
   - `GET /` and `GET /track` → HTTP `200`.
   - `GET /<verified-username>` and `GET /@<verified-username>` → HTTP `200` (and HTTP `404` for unverified/unknown).
   - `GET /admin/requests` (unauthenticated) → HTTP `307` redirect to `/admin/sign-in`.
   - Visit `/admin/setup` once to enroll the initial Admin TOTP MFA, then immediately delete `ADMIN_SETUP_TOKEN` from production environment variables and redeploy/restart.
3. **Backup Restore Verification:**
   - Periodically test restoring a `.dump` file produced by `scripts/backup-db.mjs` into an isolated staging database using:
     ```bash
     pg_restore --clean --if-exists --no-owner --no-privileges -d "$STAGING_DATABASE_URL" tuitionraj-YYYY-MM-DD.dump
     ```
