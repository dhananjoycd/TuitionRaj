# Project: TuitionRaj.com (V1.0 MVP)

A hyper-local, AI-powered, verified tuition marketplace and multi-tenant tutor portfolio SaaS for Rajshahi, Bangladesh.

## Tech Stack

- **Framework:** Next.js 14+ (App Router), TypeScript
- **Styling:** Tailwind CSS, Shadcn/ui, Lucide Icons
- **Database & ORM:** PostgreSQL with Prisma ORM
- **Auth:** NextAuth.js (Auth.js) with Role-Based Access Control (`ADMIN`, `TUTOR`)
- **AI Integration:** Google Gemini API (`@google/generative-ai`) + Browser Web Speech API (`bn-BD`)
- **Media & Storage:** Cloudinary or Cloudflare R2 (for Student ID cards & profile avatars)
- **Auto Poster & Messaging:** `@vercel/og` (for dynamic tuition job cards) + Telegram Bot API

## Core Rules & Business Logic

1. **Zero-Friction Guardian Flow:** Guardians DO NOT need to register/login. They use a Bengali AI Voice/Text chatbot on the homepage to submit tuition requirements. Data is parsed into JSON via Gemini AI and saved as `PENDING`.
2. **Tutor Verification:** Tutors register, upload Student ID cards (RU, RUET, RMC, Colleges), and get a `Verified` badge only after Admin approval.
3. **Hyper-Local Rajshahi Areas:** Filter jobs & tutors by areas: `Uposhohor`, `Kazla`, `Binodpur`, `Padma Residential`, `Bhadra`, `Laxmipur`, `Shaheb Bazar`, `Talaimari`, `Kadirganj`.
4. **Multi-Tenant Subdomain Portfolios:** Every verified tutor gets a free subdomain (`[username].tuitionraj.com`) handled via Next.js `middleware.ts` rewriting to `/portfolio/[username]`.
5. **Wallet & Credit System (Double-Entry Ledger):** Tutors buy credits via manual bKash/Nagad (`TrxID` submission -> Admin approval). Applying to a tuition deducts credits (`HELD`). If a tuition is canceled by the guardian, credits are automatically refunded (`REFUND`).
6. **Privacy & Anti-Bypass:** Guardian phone numbers and exact addresses are hidden until a tutor applies using credits and gets approved/shortlisted.
7. **Admin Auto-Broadcasting:** When an Admin clicks `Approve` on a `PENDING` tuition post, the system generates an OG image card and auto-posts it to an official Telegram channel via webhook/API.
