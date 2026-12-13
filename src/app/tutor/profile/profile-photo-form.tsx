"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Camera, ImagePlus } from "lucide-react";
import { uploadTutorProfilePhoto, type TutorActionState } from "@/app/tutor/actions";

const initialState: TutorActionState = { status: "idle" };

function UploadButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-900 disabled:opacity-60 cursor-pointer sm:text-sm"
    >
      <ImagePlus className="h-4 w-4" aria-hidden="true" />
      {pending ? "আপলোড হচ্ছে…" : "প্রোফাইল ছবি আপলোড করুন"}
    </button>
  );
}

export function ProfilePhotoForm({
  currentPhotoUrl,
  fullName,
}: {
  currentPhotoUrl: string | null;
  fullName: string;
}) {
  const [state, formAction] = useActionState(uploadTutorProfilePhoto, initialState);

  return (
    <form action={formAction} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="shrink-0">
          {currentPhotoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={currentPhotoUrl}
              alt={`${fullName}-এর প্রোফাইল ছবি`}
              className="h-20 w-20 rounded-2xl border border-emerald-200 object-cover shadow-xs"
            />
          ) : (
            <div className="grid h-20 w-20 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white text-slate-400">
              <Camera className="h-7 w-7" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">পাবলিক প্রোফাইল ছবি</h2>
            <p className="text-xs text-slate-600">
              অভিভাবকের আস্থা বাড়াতে আপনার স্পষ্ট প্রোফাইল ছবি দিন। আপলোডের সময় ছবি রিসাইজ (৬৪০x৬৪০) ও EXIF/লোকেশন মেটাডাটা স্বয়ংক্রিয়ভাবে মুছে ফেলা হয়।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              name="profilePhoto"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp"
              aria-label="প্রোফাইল ছবি নির্বাচন করুন"
              className="max-w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:font-bold file:text-emerald-900"
            />
            <UploadButton />
          </div>

          {state.status === "error" && (
            <p role="alert" className="text-xs font-semibold text-rose-700">{state.message}</p>
          )}
          {state.status === "success" && (
            <p role="status" className="text-xs font-semibold text-emerald-800">{state.message}</p>
          )}
        </div>
      </div>
    </form>
  );
}
