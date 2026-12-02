"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Mic, MicOff, Sparkles } from "lucide-react";
import { buildGuardianDraft, GUARDIAN_DRAFT_STORAGE_KEY } from "@/lib/guardian-requests/draft";

const emptySubscribe = () => () => {};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const speechWindow = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

const samplePrompts = [
  "উপশহরে ক্লাস ৮-এর গণিত ও ইংরেজি টিউটর দরকার",
  "কাজলায় এইচএসসি পদার্থবিজ্ঞান ও রসায়নের জন্য টিউটর চাই",
  "পদ্মা আবাসিকে ৫ম শ্রেণির সব বিষয়ের জন্য ফিমেল টিউটর",
];

export function VoiceRequestBox() {
  const router = useRouter();
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [text, setText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const speechSupported = useSyncExternalStore(
    emptySubscribe,
    () => getSpeechRecognitionCtor() !== null,
    () => true,
  );

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  function toggleVoiceInput() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      setFeedback("আপনার ব্রাউজারে সরাসরি বাংলা ভয়েস ইনপুট সমর্থিত নয়। নিচের ঘরে বাংলায় লিখে পাঠাতে পারেন।");
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = "bn-BD";
      recognition.continuous = false;
      recognition.interimResults = true;

      const baseText = text.trim();
      let latestFinal = "";

      recognition.onresult = (event) => {
        let interim = "";
        let finalized = "";

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0]?.transcript ?? "";
          if (event.results[i].isFinal) {
            finalized += `${transcript} `;
          } else {
            interim += transcript;
          }
        }

        if (finalized) {
          latestFinal = `${latestFinal} ${finalized}`.trim();
        }

        const combined = [baseText, latestFinal, interim.trim()].filter(Boolean).join(" ");
        setText(combined);
        setFeedback(null);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setFeedback("মাইক্রোফোনের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন অথবা নিচে লিখে জানান।");
        } else if (event.error !== "aborted") {
          setFeedback("ভয়েস শুনতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন বা নিচে লিখে দিন।");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setFeedback(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setFeedback("ভয়েস ইনপুট চালু করা যায়নি। নিচের টেক্সট বক্সে বাংলায় লিখে রিকোয়েস্ট পাঠান।");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) {
      setFeedback("টিউশনের বিবরণ মুখে বলুন অথবা নিচের ঘরে সংক্ষেপে লিখুন।");
      return;
    }

    setIsSubmitting(true);
    let draft = buildGuardianDraft(cleaned);

    try {
      const response = await fetch("/api/tuition/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleaned }),
      });
      if (response.ok) {
        const result = (await response.json()) as { draft?: typeof draft };
        if (result.draft) {
          draft = result.draft;
        }
      }
    } catch {
      // Fallback to local deterministic draft parsing.
    }

    try {
      window.sessionStorage.setItem(GUARDIAN_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // If sessionStorage is restricted, continue cleanly to the request form.
    }

    router.push("/tuition/request");
  }

  return (
    <div className="mx-auto mt-7 max-w-2xl rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-lg shadow-emerald-950/5 sm:mt-8 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          লগইন ছাড়াই বাংলা AI ভয়েস ও টেক্সট রিকোয়েস্ট
        </span>
        <span className="text-xs font-medium text-slate-500">১ মিনিটে তথ্য দিন</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:flex-row sm:justify-between">
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold text-slate-800">
              {isListening ? "শুনছি… বাংলায় আপনার চাহিদা বলুন" : "টাইপ করতে ঝামেলা? সরাসরি বাংলায় বলুন"}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              যেমন: এলাকা, শ্রেণি, বিষয় ও সম্ভাব্য বেতন বলে বা লিখে রিকোয়েস্ট পাঠান।
            </p>
          </div>

          <button
            type="button"
            onClick={toggleVoiceInput}
            aria-pressed={isListening}
            className={`relative inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white shadow-sm transition-all cursor-pointer ${
              isListening
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-emerald-700 hover:bg-emerald-800"
            }`}
          >
            <span
              aria-hidden="true"
              className={`mic-pulse-ring pointer-events-none absolute inset-0 rounded-full ${
                isListening ? "bg-rose-500/45" : "bg-emerald-600/35"
              }`}
            />
            {isListening ? (
              <>
                <MicOff className="relative h-4 w-4" aria-hidden="true" />
                <span className="relative">থামুন</span>
              </>
            ) : (
              <>
                <Mic className="relative h-4 w-4" aria-hidden="true" />
                <span className="relative">🎙️ মুখে বলুন</span>
              </>
            )}
          </button>
        </div>

        <div>
          <label htmlFor="hero-guardian-request" className="sr-only">
            টিউশনের বিবরণ বাংলায় লিখুন
          </label>
          <textarea
            id="hero-guardian-request"
            rows={3}
            maxLength={600}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="এখানে বাংলায় লিখুন বা মাইক্রোফোনে বলুন — যেমন: কাজলায় ক্লাস ৯-এর গণিত ও পদার্থবিজ্ঞানের জন্য সপ্তাহে ৪ দিন অভিজ্ঞ টিউটর দরকার, বেতন ৫০০০ টাকা।"
            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none sm:text-base"
          />
        </div>

        {!speechSupported && !feedback && (
          <p className="text-xs text-slate-500">
            এই ব্রাউজারে ভয়েস রেকগনিশন পাওয়া যায়নি; নিচের টেক্সট বক্সে বাংলায় লিখে পাঠাতে পারবেন।
          </p>
        )}

        {feedback && (
          <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            {feedback}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5">
          {samplePrompts.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setText(sample);
                setFeedback(null);
              }}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
            >
              + {sample}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-900 disabled:opacity-60 sm:w-auto sm:text-base cursor-pointer"
          >
            {isSubmitting ? "তথ্য প্রস্তুত হচ্ছে…" : "রিকোয়েস্ট পাঠান"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            href="/tuition/request"
            className="inline-flex items-center justify-center text-xs font-semibold text-emerald-800 underline-offset-4 hover:underline sm:text-sm"
          >
            সরাসরি পূর্ণ ফর্ম পূরণ করুন
          </Link>
        </div>
      </form>
    </div>
  );
}
