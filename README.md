# TuitionRaj.com

রাজশাহীকেন্দ্রিক বাংলা-প্রথম হোম টিউশন মার্কেটপ্লেস ও ভেরিফাইড টিউটর পোর্টফোলিও প্ল্যাটফর্ম।

## মূল বৈশিষ্ট্যসমূহ

- **অভিভাবক ফ্লো (লগইন ছাড়াই):** বাংলা AI ভয়েস (`bn-BD`) ও টেক্সট রিকোয়েস্ট, রেফারেন্স কোড (`TR-XXXXXX`) জেনারেশন এবং `/track`-এ লাইভ অবস্থা ট্র্যাকিং, সংশোধন নোট ও বাতিলের সুবিধা।
- **পাবলিক টিউটর পোর্টফোলিও:** ভেরিফাইড টিউটরদের প্রোফাইল সরাসরি **`tuitionraj.com/[username]`** (পাশাপাশি `/@[username]` ও `/t/[username]`) এ SEO মেটাডাটা, রিভিউ, ও "ডেমো ক্লাসের অনুরোধ" বাটনসহ প্রদর্শিত হয়। সাব-ডোমেইন রাউটিং (`ENABLE_WILDCARD_SUBDOMAINS=false`) অপশনাল।
- **টিউটর ও ওয়ালেট স্টেট মেশিন:** `Serializable` + `FOR UPDATE` লকিংসহ `APPLIED (HELD)` -> `UNDER_REVIEW` -> `SELECTED (CAPTURED)` ও অটো-রিলিজ (`TUITION_CANCELLED` / `TUTOR_WITHDRAWN`)। সার্ভার-নির্ধারিত ক্রেডিট প্যাকেজ ও ইউনিক `(channel, trxId)` যাচাই।
- **গোপনীয়তা ও স্টোরেজ নিরাপত্তা:** অভিভাবকের ফোন নম্বর ও সুনির্দিষ্ট ঠিকানা `SELECTED` বা অ্যাডমিন কন্টাক্ট-আনলক না হওয়া পর্যন্ত সকল DTO থেকে বাদ থাকে। প্রোফাইল ছবি EXIF-মুক্ত WebP, আর আইডি কার্ড ও লাইভ সেলফি প্রাইভেট R2 বাকেটে সংরক্ষিত থাকে।
- **অ্যাডমিন অপারেশনস ও টেলিগ্রাম:** TOTP MFA-সুরক্ষিত অনুরোধ, ভেরিফিকেশন, পেমেন্ট, আবেদন কিউ, সার্চযোগ্য অডিট লগ (`/admin/audit-logs`), এবং রিট্রাইযোগ্য `@vercel/og` টেলিগ্রাম ব্রডকাস্টার।

## লোকাল ডেভেলপমেন্ট সেটআপ

1. Node.js `20.20+` এবং PostgreSQL (স্থানীয় dev পোর্ট `5433` বা আপনার কনফিগার অনুযায়ী) চালু রাখুন।
2. `npm install` চালান।
3. `.env.example` কপি করে `.env.local` তৈরি করুন এবং নিজের লোকাল PostgreSQL ও র‍্যান্ডম সিক্রেট (`AUTH_SECRET`, `MFA_ENCRYPTION_KEY`, `ADMIN_SETUP_TOKEN`) বসান।
4. `npm run db:deploy` এবং `npm run db:generate` চালান।
5. `npm run dev` চালিয়ে `http://localhost:3000` খুলুন।

## যাচাই ও টেস্ট কমান্ড

- `npm run typecheck` — TypeScript যাচাই
- `npm run lint` — ESLint যাচাই
- `npm test` — Vitest ইউনিট ও লাইভ PostgreSQL ইন্টিগ্রেশন টেস্ট
- `npm run build` — প্রোডাকশন Next.js বিল্ড
- `node scripts/backup-db.mjs` — নিরাপদ `pg_dump` ব্যাকআপ স্ক্রিপ্ট

## ডকুমেন্টেশন

- `MASTER_PLAN.md`: অনুমোদিত প্রোডাক্ট স্কোপ ও বিজনেস রুলস
- `PROJECT_PROGRESS.md`: যাচাইকৃত ইমপ্লিমেন্টেশন ও টেস্ট লগ
- `DEPLOYMENT.md`: Vercel/Cloudflare এবং VPS/Coolify প্রোডাকশন ডেপ্লয়মেন্ট গাইড
- `docs/architecture/system-overview.md`: রুট, ডেটা ফ্লো ও পারমিশন ম্যাট্রিক্স
