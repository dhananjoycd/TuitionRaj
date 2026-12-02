"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PasswordInput } from "@/components/password-input";

type SetupResponse = { message?: string; challengeToken?: string; secret?: string; qrDataUrl?: string; success?: boolean };
type ActiveChallenge = { challengeToken: string; secret: string; qrDataUrl: string };

export function AdminSetupForm() {
  const [challenge, setChallenge] = useState<ActiveChallenge | null>(null);
  const [setupToken, setSetupToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [complete, setComplete] = useState(false);
  const [pending, setPending] = useState(false);

  async function startSetup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: "start", setupToken, email, password }),
      });
      const data = await response.json() as SetupResponse;
      if (!response.ok || !data.challengeToken || !data.qrDataUrl || !data.secret) throw new Error(data.message ?? "সেটআপ শুরু হয়নি।");
      setChallenge({ challengeToken: data.challengeToken, qrDataUrl: data.qrDataUrl, secret: data.secret });
      setPassword("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "সেটআপ শুরু হয়নি।");
    } finally {
      setPending(false);
    }
  }

  async function verifySetup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challenge?.challengeToken) return;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: "verify", setupToken, challengeToken: challenge.challengeToken, code }),
      });
      const data = await response.json() as SetupResponse;
      if (!response.ok || !data.success) throw new Error(data.message ?? "কোড যাচাই হয়নি।");
      setComplete(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "কোড যাচাই হয়নি।");
    } finally {
      setPending(false);
    }
  }

  if (complete) {
    return (
      <div className="alert alert-success" role="status">
        অ্যাডমিন অ্যাকাউন্ট ও দুই ধাপের যাচাইকরণ সেটআপ সম্পন্ন। `.env.local` থেকে `ADMIN_SETUP_TOKEN` সরিয়ে দিন। <Link href="/admin/sign-in">এখন প্রবেশ করুন</Link>।
      </div>
    );
  }

  if (challenge) {
    return (
      <form onSubmit={verifySetup}>
        <div className="alert alert-success" role="status">
          <strong>প্রমাণীকরণ অ্যাপে TuitionRaj যোগ করুন</strong>
          <div style={{ marginTop: 12, textAlign: "center" }}>
            <Image src={challenge.qrDataUrl} width={220} height={220} unoptimized alt="প্রমাণীকরণ অ্যাপ দিয়ে স্ক্যান করার কিউআর কোড" />
          </div>
          <p>কিউআর কোড স্ক্যান না হলে এই গোপন সংকেতটি হাতে লিখে যোগ করুন:</p>
          <code style={{ display: "block", overflowWrap: "anywhere", userSelect: "all" }}>{challenge.secret}</code>
        </div>
        <div className="field">
          <label htmlFor="totp">প্রমাণীকরণ অ্যাপের ৬ অঙ্কের কোড</label>
          <input className="control" id="totp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} />
        </div>
        {message && <div className="alert alert-error" role="alert">{message}</div>}
        <button className="button button-primary button-full" style={{ marginTop: 18 }} disabled={pending}>
          {pending ? "যাচাই হচ্ছে…" : "দুই ধাপের যাচাইকরণ সম্পন্ন করুন"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={startSetup}>
      <div className="field-grid">
        <div className="field field-full">
          <label htmlFor="setupToken">একবারের সেটআপ সংকেত</label>
          <PasswordInput
            id="setupToken"
            autoComplete="off"
            required
            minLength={12}
            value={setupToken}
            onChange={(event) => setSetupToken(event.target.value)}
            inputClassName="control control-password"
          />
        </div>
        <div className="field field-full">
          <label htmlFor="email">অ্যাডমিনের ইমেইল</label>
          <input className="control" id="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="field field-full">
          <label htmlFor="password">পাসওয়ার্ড</label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            inputClassName="control control-password"
          />
          <p className="help-text">কমপক্ষে ১২ অক্ষর। কোনো পূর্বনির্ধারিত পাসওয়ার্ড নেই।</p>
        </div>
      </div>
      {message && <div className="alert alert-error" role="alert">{message}</div>}
      <button className="button button-primary button-full" style={{ marginTop: 18 }} disabled={pending}>
        {pending ? "সেটআপ হচ্ছে…" : "প্রমাণীকরণ অ্যাপ সেটআপ শুরু করুন"}
      </button>
    </form>
  );
}
