"use client";

import { useActionState } from "react";
import { adminSignIn, type AdminSignInState } from "./actions";
import { PasswordInput } from "@/components/password-input";

const initialState: AdminSignInState = {};

export function AdminSignInForm() {
  const [state, action, pending] = useActionState(adminSignIn, initialState);
  return (
    <form action={action}>
      <div className="field-grid">
        <div className="field field-full">
          <label htmlFor="email">অ্যাডমিনের ইমেইল</label>
          <input className="control" id="email" name="email" type="email" autoComplete="username" required maxLength={254} />
        </div>
        <div className="field field-full">
          <label htmlFor="password">পাসওয়ার্ড</label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            maxLength={128}
            inputClassName="control control-password"
          />
        </div>
        <div className="field field-full">
          <label htmlFor="token">প্রমাণীকরণ অ্যাপের ৬ অঙ্কের কোড</label>
          <input className="control" id="token" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
        </div>
      </div>
      {state.error && <div className="alert alert-error" role="alert">{state.error}</div>}
      <button className="button button-primary button-full" style={{ marginTop: 18 }} disabled={pending}>
        {pending ? "প্রবেশ করা হচ্ছে…" : "নিরাপদে প্রবেশ করুন"}
      </button>
    </form>
  );
}
