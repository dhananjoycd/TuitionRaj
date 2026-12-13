"use client";

import { useState } from "react";
import { BadgeCheck, BookOpenCheck, ClipboardList, PhoneCall, Send, UserCheck } from "lucide-react";

type TabKey = "guardian" | "tutor";

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: typeof ClipboardList;
}

const guardianSteps: StepItem[] = [
  {
    number: "১",
    title: "বাংলায় প্রয়োজন জানান",
    description: "লগইন ছাড়াই ভয়েস বা টেক্সট বক্সে শ্রেণি, বিষয়, এলাকা ও মোবাইল নম্বর দিয়ে অনুরোধ জমা দিন।",
    icon: ClipboardList,
  },
  {
    number: "২",
    title: "ফোন কনফার্মেশন ও যাচাই",
    description: "আমাদের টিম আপনার সাথে ফোনে কথা বলে তথ্য নিশ্চিত করে ও যোগ্য টিউটরদের কাছে প্রকাশ করে।",
    icon: PhoneCall,
  },
  {
    number: "৩",
    title: "ভেরিফাইড টিউটর নির্বাচন",
    description: "RU/RUET/RMC-সহ ভেরিফাইড টিউটরদের প্রোফাইল দেখে পছন্দমতো টিউটর নিশ্চিত করুন।",
    icon: UserCheck,
  },
];

const tutorSteps: StepItem[] = [
  {
    number: "১",
    title: "রেজিস্ট্রেশন ও আইডি ভেরিফিকেশন",
    description: "অ্যাকাউন্ট খুলে আপনার শিক্ষাগত তথ্য ও স্টুডেন্ট আইডি কার্ড আপলোড করে ভেরিফাইড ব্যাজ নিন।",
    icon: BadgeCheck,
  },
  {
    number: "২",
    title: "এলাকাভিত্তিক টিউশন খুঁজুন",
    description: "রাজশাহীর উপশহর, কাজলা, বিনোদপুরসহ আপনার পছন্দের এলাকার লাইভ টিউশনগুলো দেখুন।",
    icon: BookOpenCheck,
  },
  {
    number: "৩",
    title: "আবেদন করুন ও টিউশন শুরু করুন",
    description: "পছন্দের টিউশনে আবেদন করুন এবং বাছাইকৃত হলে অভিভাবকের সাথে যোগাযোগ করে পড়ানো শুরু করুন।",
    icon: Send,
  },
];

export function HowItWorksTabs() {
  const [activeTab, setActiveTab] = useState<TabKey>("guardian");
  const steps = activeTab === "guardian" ? guardianSteps : tutorSteps;

  return (
    <div>
      <div className="mt-6 flex justify-center">
        <div
          role="tablist"
          aria-label="ব্যবহারকারীর ধরন অনুযায়ী ধাপ"
          className="inline-grid grid-cols-2 rounded-2xl border border-slate-200 bg-slate-100 p-1.5"
        >
          <button
            type="button"
            role="tab"
            id="tab-guardian"
            aria-selected={activeTab === "guardian"}
            aria-controls="panel-how-it-works"
            onClick={() => setActiveTab("guardian")}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer sm:px-6 sm:py-2.5 sm:text-sm ${
              activeTab === "guardian"
                ? "bg-emerald-800 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            অভিভাবকদের জন্য
          </button>
          <button
            type="button"
            role="tab"
            id="tab-tutor"
            aria-selected={activeTab === "tutor"}
            aria-controls="panel-how-it-works"
            onClick={() => setActiveTab("tutor")}
            className={`rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer sm:px-6 sm:py-2.5 sm:text-sm ${
              activeTab === "tutor"
                ? "bg-emerald-800 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            টিউটরদের জন্য
          </button>
        </div>
      </div>

      <div
        role="tabpanel"
        id="panel-how-it-works"
        aria-labelledby={activeTab === "guardian" ? "tab-guardian" : "tab-tutor"}
        className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6"
      >
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <article
              key={step.number}
              className="relative flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-emerald-900">
                  {step.number}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
