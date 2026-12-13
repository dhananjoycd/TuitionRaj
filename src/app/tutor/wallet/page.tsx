import type { Metadata } from "next";
import Link from "next/link";
import { Coins, History, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PaymentIssueButton } from "@/app/tutor/wallet/payment-issue-button";
import { WalletTopUpForm } from "@/app/tutor/wallet/wallet-form";
import { getPrisma } from "@/lib/prisma";
import { requireTutor } from "@/lib/require-tutor";
import { paymentStatusLabels, walletLedgerTypeLabels } from "@/lib/status-labels";
import { getPaymentMerchantConfig } from "@/lib/wallet/ledger";

export const metadata: Metadata = {
  title: "টিউটর ওয়ালেট ও ক্রেডিট",
};

export const dynamic = "force-dynamic";

export default async function TutorWalletPage() {
  const tutor = await requireTutor();
  const prisma = getPrisma();
  const merchants = getPaymentMerchantConfig();

  const [wallet, submissions] = await Promise.all([
    prisma.walletAccount.findUnique({
      where: { userId: tutor.id },
      select: {
        balance: true,
        reserved: true,
        entries: {
          orderBy: { createdAt: "desc" },
          take: 25,
          select: {
            id: true,
            type: true,
            amount: true,
            reservedDelta: true,
            balanceAfter: true,
            reservedAfter: true,
            reason: true,
            createdAt: true,
          },
        },
      },
    }),
    prisma.paymentSubmission.findMany({
      where: { tutorUserId: tutor.id },
      orderBy: { createdAt: "desc" },
      take: 15,
      select: {
        id: true,
        channel: true,
        amountBdt: true,
        creditsRequested: true,
        trxId: true,
        status: true,
        reviewNote: true,
        issueNote: true,
        createdAt: true,
      },
    }),
  ]);

  const available = wallet?.balance ?? 0;
  const reserved = wallet?.reserved ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold text-slate-500">
          <Link href="/tutor" className="hover:text-emerald-800">ড্যাশবোর্ড</Link> / ওয়ালেট ও ক্রেডিট
        </p>

        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-950 p-6 text-white shadow-sm">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
              <Coins className="h-4 w-4" aria-hidden="true" />
              ব্যবহারযোগ্য ক্রেডিট ব্যালেন্স
            </span>
            <p className="mt-2 text-3xl font-bold">{available} ক্রেডিট</p>
            <p className="mt-1 text-xs text-emerald-200">সংরক্ষিত (চলমান আবেদনে আটকে থাকা): {reserved} ক্রেডিট</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              অফিশিয়াল পেমেন্ট নির্দেশনা
            </h2>
            {merchants.bkashNumber || merchants.nagadNumber ? (
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {merchants.bkashNumber && <li><strong>bKash:</strong> {merchants.bkashNumber}</li>}
                {merchants.nagadNumber && <li><strong>Nagad:</strong> {merchants.nagadNumber}</li>}
              </ul>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                অফিশিয়াল bKash/Nagad নম্বর অ্যাডমিন কর্তৃক কনফিগার করা হলে এখানে প্রদর্শিত হবে। প্যাকেজ অনুযায়ী সেন্ড মানি করার পর নিচের ফর্মে TrxID জমা দিন।
              </p>
            )}
          </div>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h1 className="text-xl font-bold text-emerald-950">ম্যানুয়াল পেমেন্ট (bKash / Nagad) জমা দিন</h1>
          <p className="mt-1 text-xs text-slate-600">
            পেমেন্ট প্যাকেজ সার্ভার থেকে নির্ধারিত। যাচাই শেষে অ্যাডমিন অনুমোদন করলে ক্রেডিট আপনার ওয়ালেটে যুক্ত হবে।
          </p>
          <div className="mt-5">
            <WalletTopUpForm />
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-lg font-bold text-slate-900">পেমেন্ট জমার ইতিহাস</h2>
            {submissions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">এখনো কোনো পেমেন্ট জমা দেওয়া হয়নি।</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 text-sm">
                {submissions.map((item) => {
                  const statusMeta = paymentStatusLabels[item.status];
                  const canReportIssue =
                    item.status === "PENDING_REVIEW" ||
                    item.status === "NEEDS_INFORMATION" ||
                    item.status === "REJECTED";
                  return (
                    <li key={item.id} className="py-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong>{item.channel} · {item.amountBdt} টাকা ({item.creditsRequested} ক্রেডিট)</strong>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusMeta.tone}`}>
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-slate-500">TrxID: {item.trxId}</p>
                      <p className="mt-1 text-xs text-slate-600">{statusMeta.hint}</p>
                      {item.reviewNote && (
                        <p className="mt-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-800">
                          অ্যাডমিনের মন্তব্য: {item.reviewNote}
                        </p>
                      )}
                      {canReportIssue && (
                        <PaymentIssueButton submissionId={item.id} existingIssueNote={item.issueNote} />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <History className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              অপরিবর্তনীয় ক্রেডিট লেজার
            </h2>
            {!wallet || wallet.entries.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">এখনো কোনো ক্রেডিট লেনদেন হয়নি।</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 text-sm">
                {wallet.entries.map((entry) => (
                  <li key={entry.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800">{entry.reason}</span>
                      <span className={`font-bold ${entry.amount >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {walletLedgerTypeLabels[entry.type]} · ব্যবহারযোগ্য: {entry.balanceAfter} · সংরক্ষিত: {entry.reservedAfter}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
