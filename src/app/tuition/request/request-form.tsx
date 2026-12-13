"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CircleCheck } from "lucide-react";
import { submitGuardianRequest, type GuardianRequestActionState } from "@/app/actions/guardian-request";
import { CopyCodeButton } from "@/components/copy-code-button";
import { rajshahiAreaLabels, rajshahiAreas } from "@/lib/areas";
import { GUARDIAN_DRAFT_STORAGE_KEY, type GuardianDraftPayload } from "@/lib/guardian-requests/draft";

const initialState: GuardianRequestActionState = { status: "idle" };
const weekDays = ["শনিবার", "রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার"];
const classOptions = ["প্রাক-প্রাথমিক", "১ম–৫ম শ্রেণি", "৬ষ্ঠ–৮ম শ্রেণি", "৯ম–১০ম শ্রেণি", "একাদশ–দ্বাদশ", "বিশ্ববিদ্যালয়", "অন্যান্য"];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="button button-primary" type="submit" disabled={pending}>
      {pending ? "জমা হচ্ছে…" : "নিশ্চিত করে জমা দিন"}
      {!pending && <Check size={17} aria-hidden="true" />}
    </button>
  );
}

export function GuardianRequestForm({
  initialRequestedTutor = "",
}: {
  initialRequestedTutor?: string;
}) {
  const [state, formAction] = useActionState(submitGuardianRequest, initialState);
  const [review, setReview] = useState(false);
  const [submissionKey, setSubmissionKey] = useState("");
  const valuesRef = useRef<Record<string, string>>({});
  const [subjectsText, setSubjectsText] = useState("");
  const [scheduleDays, setScheduleDays] = useState<string[]>([]);
  const [area, setArea] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [draftLoaded, setDraftLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(GUARDIAN_DRAFT_STORAGE_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored) as Partial<GuardianDraftPayload>;
      window.sessionStorage.removeItem(GUARDIAN_DRAFT_STORAGE_KEY);
      queueMicrotask(() => {
        if (parsed.rawText) setAdditionalNotes(parsed.rawText);
        if (parsed.suggestedArea) setArea(parsed.suggestedArea);
        if (parsed.suggestedClassLevel) setClassLevel(parsed.suggestedClassLevel);
        if (parsed.suggestedSubjects) setSubjectsText(parsed.suggestedSubjects);
        if (parsed.suggestedBudget) setBudgetRange(parsed.suggestedBudget);
        setDraftLoaded(true);
      });
    } catch {
      // Ignore malformed draft storage.
    }
  }, []);
  const subjects = useMemo(
    () => subjectsText.split(/[\n,،]/).map((subject) => subject.trim()).filter(Boolean),
    [subjectsText],
  );

  if (state.status === "success") {
    return (
      <div aria-live="polite">
        <span className="confirmation-mark"><CircleCheck size={30} aria-hidden="true" /></span>
        <h1 className="form-title" id="request-title">আপনার অনুরোধ জমা হয়েছে</h1>
        <p className="form-subtitle">আমাদের প্রতিনিধি আপনার দেওয়া নম্বরে যোগাযোগ করবেন। রেফারেন্স নম্বরটি সংরক্ষণ করে রাখুন।</p>
        <div className="reference-box flex flex-wrap items-center justify-between gap-3">
          <div>
            <span>আপনার সহজ টিউশন / ট্র্যাকিং কোড</span>
            <strong className="font-mono tracking-wider tabular-nums">{state.referenceCode}</strong>
          </div>
          <CopyCodeButton code={state.referenceCode} />
        </div>
        <p className="help-text">এই কোড ও আপনার ফোন নম্বরের শেষ ৪টি সংখ্যা দিয়ে যেকোনো সময় অনুরোধের লাইভ অবস্থা দেখতে, সংশোধন করতে বা বাতিল করতে পারবেন।</p>
        <div className="form-actions" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
          <Link className="button button-primary" href={`/track?code=${encodeURIComponent(state.referenceCode)}`}>
            লাইভ অবস্থা ট্র্যাক করুন
          </Link>
          <Link className="button button-secondary" href="/">হোমে ফিরে যান</Link>
        </div>
      </div>
    );
  }

  const fieldErrorList = state.status === "error" ? Object.values(state.fieldErrors ?? {}).flat() : [];

  return (
    <>
      <div className="progress-row" aria-label={review ? "ধাপ ২: তথ্য যাচাই" : "ধাপ ১: তথ্য দিন"}>
        <span className={`progress-step ${!review ? "active" : ""}`} />
        <span className={`progress-step ${review ? "active" : ""}`} />
      </div>
      <h1 className="form-title" id="request-title">{review ? "তথ্যগুলো একবার দেখে নিন" : "আপনার টিউশনের প্রয়োজন জানান"}</h1>
      <p className="form-subtitle">{review ? "ভুল থাকলে আগের ধাপে ফিরে সংশোধন করুন।" : "প্রয়োজনীয় তথ্য দিন। ফোন নম্বরটি অ্যাডমিনের সঙ্গে যোগাযোগের জন্য লাগবে।"}</p>

      {initialRequestedTutor && !review && (
        <div className="alert alert-success" role="status">
          নির্বাচিত টিউটর <strong>@{initialRequestedTutor}</strong>-এর ডেমো ক্লাসের অনুরোধ হিসেবে চিহ্নিত করা হচ্ছে।
        </div>
      )}

      {draftLoaded && !review && (
        <div className="alert alert-success" role="status">
          হোমপেজে দেওয়া আপনার বিবরণ নিচে যোগ করা হয়েছে। অনুগ্রহ করে মোবাইল নম্বর, দিন ও অন্যান্য তথ্য যাচাই করে নিন।
        </div>
      )}

      {state.status === "error" && (
        <div className="alert alert-error" role="alert">
          <strong>{state.message}</strong>
          {fieldErrorList.length > 0 && <ul>{fieldErrorList.map((message, index) => <li key={`${message}-${index}`}>{message}</li>)}</ul>}
        </div>
      )}

      {review ? (
        <form action={formAction}>
          <input type="hidden" name="submissionKey" value={submissionKey} />
          <input type="hidden" name="guardianName" value={formValue("guardianName")} />
          <input type="hidden" name="contactPhone" value={formValue("contactPhone")} />
          <input type="hidden" name="exactAddress" value={formValue("exactAddress")} />
          <input type="hidden" name="classLevel" value={formValue("classLevel")} />
          <input type="hidden" name="curriculum" value={formValue("curriculum")} />
          <input type="hidden" name="area" value={area} />
          <input type="hidden" name="scheduleDetails" value={formValue("scheduleDetails")} />
          <input type="hidden" name="budgetRange" value={formValue("budgetRange")} />
          <input type="hidden" name="additionalNotes" value={formValue("additionalNotes")} />
          <input type="hidden" name="requestedTutorUsername" value={initialRequestedTutor} />
          <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {subjects.map((subject, index) => <input type="hidden" name="subjects" value={subject} key={`${subject}-${index}`} />)}
          {scheduleDays.map((day) => <input type="hidden" name="scheduleDays" value={day} key={day} />)}
          <dl className="summary-list">
            <SummaryRow label="অভিভাবকের নাম" value={formValue("guardianName") || "দেওয়া হয়নি"} />
            <SummaryRow label="ফোন নম্বর" value={formValue("contactPhone")} />
            <SummaryRow label="সুনির্দিষ্ট ঠিকানা" value={formValue("exactAddress") || "উল্লেখ করা হয়নি"} />
            <SummaryRow label="শ্রেণি / স্তর" value={formValue("classLevel")} />
            <SummaryRow label="কারিকুলাম" value={formValue("curriculum") || "উল্লেখ করা হয়নি"} />
            <SummaryRow label="বিষয়" value={subjects.join(", ")} />
            <SummaryRow label="এলাকা" value={rajshahiAreaLabels[area as keyof typeof rajshahiAreaLabels] ?? area} />
            <SummaryRow label="সুবিধার দিন" value={scheduleDays.join(", ")} />
            <SummaryRow label="সময়" value={formValue("scheduleDetails") || "আলোচনা সাপেক্ষে"} />
            <SummaryRow label="মাসিক বাজেট" value={formValue("budgetRange") || "উল্লেখ করা হয়নি"} />
            <SummaryRow label="অতিরিক্ত তথ্য" value={formValue("additionalNotes") || "নেই"} />
          </dl>
          <div className="form-actions">
            <button className="button button-secondary" type="button" onClick={() => setReview(false)}>
              <ArrowLeft size={17} aria-hidden="true" /> তথ্য সংশোধন করুন
            </button>
            <SubmitButton />
          </div>
        </form>
      ) : (
        <form onSubmit={(event) => {
          event.preventDefault();
          setSubmissionKey(crypto.randomUUID());
          const data = new FormData(event.currentTarget);
          valuesRef.current = Object.fromEntries(
            ["guardianName", "contactPhone", "exactAddress", "classLevel", "curriculum", "scheduleDetails", "budgetRange", "additionalNotes"]
              .map((name) => [name, String(data.get(name) ?? "")]),
          );
          setReview(true);
        }}>
          <div className="field-grid">
            <div className="field">
              <label htmlFor="guardianName">আপনার নাম <span className="optional">(ঐচ্ছিক)</span></label>
              <input className="control" id="guardianName" name="guardianName" lang="bn" maxLength={100} autoComplete="name" defaultValue={formValue("guardianName")} placeholder="যে নামে সম্বোধন করব" />
            </div>
            <div className="field">
              <label htmlFor="contactPhone">মোবাইল নম্বর <span aria-hidden="true">*</span></label>
              <input className="control" id="contactPhone" name="contactPhone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={24} defaultValue={formValue("contactPhone")} placeholder="01XXXXXXXXX" />
              <p className="help-text">এই নম্বরে আমাদের প্রতিনিধি আপনার সঙ্গে সরাসরি কথা বলবেন।</p>
            </div>
            <div className="field">
              <label htmlFor="classLevel">শ্রেণি বা শিক্ষার স্তর <span aria-hidden="true">*</span></label>
              <select className="control" id="classLevel" name="classLevel" required value={classLevel} onChange={(event) => setClassLevel(event.target.value)}>
                <option value="" disabled>বেছে নিন</option>
                {classOptions.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="curriculum">কারিকুলাম <span className="optional">(ঐচ্ছিক)</span></label>
              <input className="control" id="curriculum" name="curriculum" maxLength={80} defaultValue={formValue("curriculum")} placeholder="যেমন: বাংলা মাধ্যম, ইংরেজি মাধ্যম" />
            </div>
            <div className="field field-full">
              <label htmlFor="subjects">যে বিষয়গুলো পড়াতে হবে <span aria-hidden="true">*</span></label>
              <input className="control" id="subjects" lang="bn" value={subjectsText} onChange={(event) => setSubjectsText(event.target.value)} maxLength={500} placeholder="বিষয়ের নাম কমা দিয়ে লিখুন" required />
              <p className="help-text">একাধিক বিষয় হলে কমা দিয়ে আলাদা করুন।</p>
            </div>
            <div className="field field-full">
              <label htmlFor="area">পছন্দের এলাকা <span aria-hidden="true">*</span></label>
              <select className="control" id="area" value={area} onChange={(event) => setArea(event.target.value)} required>
                <option value="">এলাকা বেছে নিন</option>
                {rajshahiAreas.map((item) => <option value={item} key={item}>{rajshahiAreaLabels[item]}</option>)}
              </select>
            </div>
            <div className="field field-full">
              <label htmlFor="exactAddress">বাসার সুনির্দিষ্ট ঠিকানা <span className="optional">(ঐচ্ছিক — গোপন থাকবে)</span></label>
              <input className="control" id="exactAddress" name="exactAddress" lang="bn" maxLength={240} defaultValue={formValue("exactAddress")} placeholder="যেমন: বাসা নং ১২, রোড ৩, সেক্টর ২ (শুধু নির্বাচিত টিউটর দেখবেন)" />
            </div>
            <fieldset className="field field-full" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="field-label">সুবিধার দিন <span aria-hidden="true">*</span></legend>
              <div className="checkbox-grid">
                {weekDays.map((day) => (
                  <label className="choice-chip" key={day}>
                    <input type="checkbox" name="scheduleDays" value={day} checked={scheduleDays.includes(day)} onChange={(event) => setScheduleDays((current) => event.target.checked ? [...current, day] : current.filter((value) => value !== day))} />
                    <span>{day}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="scheduleDetails">পছন্দের সময় <span className="optional">(ঐচ্ছিক)</span></label>
              <input className="control" id="scheduleDetails" name="scheduleDetails" maxLength={180} defaultValue={formValue("scheduleDetails")} placeholder="যেমন: বিকেল" />
            </div>
            <div className="field">
              <label htmlFor="budgetRange">মাসিক বাজেট <span className="optional">(ঐচ্ছিক)</span></label>
              <input className="control" id="budgetRange" name="budgetRange" maxLength={80} value={budgetRange} onChange={(event) => setBudgetRange(event.target.value)} placeholder="যেমন: আলোচনা সাপেক্ষে" />
            </div>
            <div className="field field-full">
              <label htmlFor="additionalNotes">অতিরিক্ত তথ্য <span className="optional">(ঐচ্ছিক)</span></label>
              <textarea className="control" id="additionalNotes" name="additionalNotes" lang="bn" inputMode="text" maxLength={1000} value={additionalNotes} onChange={(event) => setAdditionalNotes(event.target.value)} placeholder="টিউটর খোঁজার জন্য প্রয়োজনীয় অন্য কোনো তথ্য থাকলে লিখুন" />
            </div>
          </div>
          <div className="form-actions">
            <span />
              <button className="button button-primary" type="submit" disabled={scheduleDays.length === 0 || !area}>
              তথ্য যাচাই করুন <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </>
  );

  function formValue(name: string) {
    return valuesRef.current[name] ?? "";
  }
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return <div className="summary-row"><dt>{label}</dt><dd>{value}</dd></div>;
}
