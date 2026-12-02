# TuitionRaj.com

রাজশাহীকেন্দ্রিক, বাংলা-first tuition marketplace। বর্তমান implementation workstream হলো Guardian-এর tuition request submission এবং অনুমতিপ্রাপ্ত Admin-এর phone follow-up inbox।

## Local development setup

1. Node.js `20.20.2` বা compatible supported version এবং PostgreSQL service চালু রাখুন।
2. `npm install` চালান।
3. `.env.example` কপি করে `.env.local` তৈরি করুন এবং নিজের local PostgreSQL credential ও আলাদা random secrets বসান। কোনো secret repository-তে commit করবেন না। Prisma CLI-ও Next.js environment loader দিয়ে `.env.local` পড়ে।
4. `npm run db:generate` চালান।
5. `npm run db:migrate -- --name initial` চালিয়ে local database schema তৈরি করুন। Migration SQL apply করার আগে review করুন।
6. `npm run dev` চালান এবং `http://localhost:3000` খুলুন।

## Admin setup

`/admin/setup`-এ একটি admin তৈরি ও MFA enrollment করুন। Initial setup secret `ADMIN_SETUP_TOKEN` শুধু local `.env.local`-এ দিন; admin enrollment হলে সেটি সরিয়ে ফেলুন। Authenticator app-এর TOTP ও encrypted secret storage-এর জন্য `MFA_ENCRYPTION_KEY` আবশ্যক। কোনো default admin credential বা MFA secret seed করা নেই।

## Documentation

- `MASTER_PLAN.md`: approved product scope এবং business rules
- `PROJECT_PROGRESS.md`: verified implementation status
- `docs/decisions/open-decisions.md`: unresolved owner decisions
- `docs/architecture/system-overview.md`: routes, data flow, and permissions
- `docs/design/ui-ux-plan.md`: approved UI/UX direction
