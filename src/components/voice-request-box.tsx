"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, MessageSquareText, Mic, MicOff, RotateCcw } from "lucide-react";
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
  maxAlternatives?: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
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
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const langFallbackTriedRef = useRef(false);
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
      try {
        recognitionRef.current?.abort?.();
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors on unmount.
      }
    };
  }, []);

  function startRecognition(lang: "bn-BD" | "bn-IN") {
    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      textareaRef.current?.focus();
      setFeedback(
        "এই ব্রাউজারে সরাসরি মাইক বাটন সমর্থিত নয়। নিচের ঘরে ট্যাপ করে আপনার মোবাইল কীবোর্ডের মাইক্রোফোন (Voice Typing) দিয়ে বাংলায় বলতে বা লিখতে পারেন।",
      );
      return;
    }

    if (typeof window !== "undefined" && !window.isSecureContext) {
      textareaRef.current?.focus();
      setFeedback(
        "নিরাপদ HTTPS সংযোগ ছাড়া ব্রাউজার মাইক চালু হয় না। নিচের ঘরে আপনার ফোনের কীবোর্ডের মাইক দিয়ে বাংলায় বলুন বা লিখুন।",
      );
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      const baseText = text.trim();

      recognition.onresult = (event) => {
        if (recognitionRef.current !== recognition) return;
        const finalSegments: string[] = [];
        let interimSegment = "";

        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const chunk = (result?.[0]?.transcript ?? "").trim();
          if (!chunk) continue;

          if (result.isFinal) {
            // Guard against Android Chrome emitting identical final chunks repeatedly.
            if (finalSegments[finalSegments.length - 1] !== chunk) {
              finalSegments.push(chunk);
            }
          } else {
            interimSegment = interimSegment ? `${interimSegment} ${chunk}` : chunk;
          }
        }

        const spoken = [finalSegments.join(" "), interimSegment].filter(Boolean).join(" ").trim();
        if (spoken) {
          const combined = [baseText, spoken].filter(Boolean).join(" ");
          setText(combined.slice(0, 600));
          setFeedback(null);
        }
      };

      recognition.onerror = (event) => {
        if (recognitionRef.current !== recognition) return;
        if (event.error === "language-not-supported" && lang === "bn-BD" && !langFallbackTriedRef.current) {
          langFallbackTriedRef.current = true;
          try {
            recognition.abort?.();
          } catch {
            // Ignore abort error before fallback start.
          }
          startRecognition("bn-IN");
          return;
        }

        setIsListening(false);
        recognitionRef.current = null;

        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setFeedback(
            "মাইক্রোফোনের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন অথবা নিচের ঘরে ফোনের কীবোর্ডের মাইক দিয়ে লিখুন।",
          );
        } else if (event.error === "no-speech") {
          setFeedback("কোনো কথা শোনা যায়নি। স্পষ্ট করে বলুন অথবা ফোনের কীবোর্ডের মাইক ব্যবহার করুন।");
        } else if (event.error === "network") {
          setFeedback(
            "নেটওয়ার্কের কারণে ভয়েস শনাক্ত করা যায়নি। নিচের ঘরে ফোনের কীবোর্ডের ভয়েস টাইপিং বা লিখে চেষ্টা করুন।",
          );
        } else if (event.error !== "aborted") {
          setFeedback("ভয়েস চালু করতে সমস্যা হয়েছে। নিচের টেক্সট বক্সে ফোনের কীবোর্ডের মাইক দিয়ে বলুন বা লিখুন।");
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return;
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      setFeedback(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      recognitionRef.current = null;
      textareaRef.current?.focus();
      setFeedback("ভয়েস ইনপুট চালু করা যায়নি। নিচের ঘরে বাংলায় লিখুন বা কীবোর্ডের মাইক্রোফোন ব্যবহার করুন।");
    }
  }

  function toggleVoiceInput() {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors.
      }
      setIsListening(false);
      return;
    }

    langFallbackTriedRef.current = false;
    startRecognition("bn-BD");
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
          <MessageSquareText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          লগইন ছাড়াই বাংলা ভয়েস ও টেক্সট রিকোয়েস্ট
        </span>
        <span className="text-xs font-medium text-slate-500">১ মিনিটে তথ্য দিন</span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col items-stretch gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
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
            className={`relative inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white shadow-sm transition-all cursor-pointer sm:w-auto ${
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
                <MicOff className="relative h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="relative">থামুন</span>
              </>
            ) : (
              <>
                <Mic className="relative h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="relative">মুখে বলুন</span>
              </>
            )}
          </button>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="hero-guardian-request" className="text-xs font-semibold text-slate-600">
              টিউশনের বিবরণ (ফোনের কীবোর্ডের মাইক দিয়েও বলা যাবে)
            </label>
            {text.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setText("");
                  setFeedback(null);
                  textareaRef.current?.focus();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-700 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                মুছুন
              </button>
            )}
          </div>
          <textarea
            ref={textareaRef}
            id="hero-guardian-request"
            lang="bn"
            inputMode="text"
            autoComplete="off"
            rows={3}
            maxLength={600}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="এখানে বাংলায় লিখুন বা মাইক্রোফোনে বলুন — যেমন: কাজলায় ক্লাস ৯-এর গণিত ও পদার্থবিজ্ঞানের জন্য সপ্তাহে ৪ দিন অভিজ্ঞ টিউটর দরকার, বেতন ৫০০০ টাকা।"
            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 placeholder:text-sm placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        {!speechSupported && !feedback && (
          <p className="text-xs text-slate-500">
            সরাসরি ব্রাউজার মাইক পাওয়া না গেলে নিচের ঘরে ট্যাপ করে ফোনের কীবোর্ডের মাইক (Voice Typing) দিয়ে বাংলায় বলতে বা লিখতে পারবেন।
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
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-medium text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 cursor-pointer"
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
