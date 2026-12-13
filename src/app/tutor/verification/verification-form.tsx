"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, RefreshCw, UploadCloud, VideoOff } from "lucide-react";
import { submitTutorVerification, type TutorActionState } from "@/app/tutor/actions";

const initialState: TutorActionState = { status: "idle" };

export function TutorVerificationForm() {
  const [state, formAction, pending] = useActionState(submitTutorVerification, initialState);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreviewUrl, setSelfiePreviewUrl] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopCameraStream();
      if (selfiePreviewUrl) URL.revokeObjectURL(selfiePreviewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopCameraStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startLiveCamera() {
    setCameraError(null);
    setClientError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("এই ব্রাউজারে সরাসরি লাইভ ক্যামেরা চালু করা যাচ্ছে না। নিচের ফোনের ক্যামেরা বিকল্প ব্যবহার করুন।");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraError("ক্যামেরার অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে ক্যামেরার অনুমতি দিন অথবা নিচের ফোন ক্যামেরা দিয়ে ছবি তুলুন।");
    }
  }

  function captureLiveSelfie() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 640;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], "live-selfie.jpg", { type: "image/jpeg" });
        if (selfiePreviewUrl) URL.revokeObjectURL(selfiePreviewUrl);
        setSelfieFile(capturedFile);
        setSelfiePreviewUrl(URL.createObjectURL(capturedFile));
        setClientError(null);
        stopCameraStream();
      },
      "image/jpeg",
      0.9,
    );
  }

  function handleFallbackCapture(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (selfiePreviewUrl) URL.revokeObjectURL(selfiePreviewUrl);
    setSelfieFile(file);
    setSelfiePreviewUrl(URL.createObjectURL(file));
    setClientError(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selfieFile) {
      setClientError("ভেরিফিকেশন জমা দেওয়ার আগে লাইভ ক্যামেরা দিয়ে আপনার নিজের একটি ছবি তুলুন।");
      return;
    }

    setClientError(null);
    const data = new FormData(event.currentTarget);
    data.set("liveSelfieFile", selfieFile);

    startTransition(() => {
      formAction(data);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {(state.status === "error" || clientError) && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {clientError ?? state.message}
        </div>
      )}
      {state.status === "success" && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {state.message}
        </div>
      )}

      {/* Step 1: ID Document */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
        <h2 className="text-base font-bold text-slate-900">১. স্টুডেন্ট আইডি বা এনআইডি (NID)</h2>
        <div>
          <label htmlFor="documentType" className="mb-1.5 block text-sm font-semibold text-slate-800">
            নথির ধরন *
          </label>
          <select
            id="documentType"
            name="documentType"
            required
            defaultValue="STUDENT_ID"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="STUDENT_ID">বিশ্ববিদ্যালয় / কলেজের স্টুডেন্ট আইডি কার্ড</option>
            <option value="NID">জাতীয় পরিচয়পত্র (NID)</option>
          </select>
        </div>

        <div>
          <label htmlFor="documentFile" className="mb-1.5 block text-sm font-semibold text-slate-800">
            আইডি কার্ডের স্পষ্ট ছবি বা PDF (সর্বোচ্চ ৫ মেগাবাইট) *
          </label>
          <input
            id="documentFile"
            name="documentFile"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-emerald-900"
          />
        </div>
      </div>

      {/* Step 2: Live Phone/Webcam Camera Selfie */}
      <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-emerald-950">২. লাইভ ক্যামেরা দিয়ে নিজের ছবি (Selfie) *</h2>
            <p className="text-xs text-slate-600">
              আইডি কার্ডের সাথে মুখমণ্ডল মেলানোর জন্য সরাসরি ফোনের বা কম্পিউটারের ক্যামেরা দিয়ে ছবি তুলুন।
            </p>
          </div>
          {selfieFile && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ছবি তোলা হয়েছে
            </span>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        {cameraActive && (
          <div className="space-y-3">
            <div className="relative mx-auto aspect-square max-w-xs overflow-hidden rounded-2xl border-2 border-emerald-700 bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full -scale-x-100 object-cover"
              />
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={captureLiveSelfie}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900 cursor-pointer"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                ছবি তুলুন
              </button>
              <button
                type="button"
                onClick={stopCameraStream}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <VideoOff className="h-4 w-4" aria-hidden="true" />
                বাতিল
              </button>
            </div>
          </div>
        )}

        {!cameraActive && selfiePreviewUrl && (
          <div className="flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selfiePreviewUrl}
              alt="তোলা লাইভ সেলফি প্রিভিউ"
              className="h-48 w-48 rounded-2xl border border-emerald-300 object-cover shadow-xs"
            />
            <button
              type="button"
              onClick={startLiveCamera}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              আবার লাইভ ছবি তুলুন
            </button>
          </div>
        )}

        {!cameraActive && !selfiePreviewUrl && (
          <div className="flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={startLiveCamera}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-emerald-900 cursor-pointer"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              ক্যামেরা চালু করে লাইভ ছবি তুলুন
            </button>

            <label className="text-xs font-medium text-slate-600">
              অথবা সরাসরি মোবাইল ক্যামেরা অ্যাপ ব্যবহার করুন:
              <input
                type="file"
                accept="image/*"
                capture="user"
                onChange={handleFallbackCapture}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:font-bold file:text-emerald-900"
              />
            </label>
          </div>
        )}

        {cameraError && (
          <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            {cameraError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-900 disabled:opacity-60 cursor-pointer sm:w-auto"
      >
        <UploadCloud className="h-4 w-4" aria-hidden="true" />
        {pending ? "নিরাপদে আপলোড হচ্ছে…" : "আইডি ও লাইভ ছবি জমা দিন"}
      </button>
    </form>
  );
}
