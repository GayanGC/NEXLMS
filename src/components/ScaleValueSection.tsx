"use client";

import {
  FileText,
  QrCode,
  ShieldAlert,
  PackageCheck,
  ArrowRight,
} from "lucide-react";

const valueCards = [
  {
    icon: FileText,
    title: "Fee & Cash Ledger",
    description:
      "Record cash payments at the gate and online bank transfers in one place. See collected totals and pending dues immediately.",
  },
  {
    icon: QrCode,
    title: "Gate Scan to Parent SMS",
    description:
      "Scan student cards with a phone camera or USB barcode reader. Parents receive an SMS as soon as their child enters the hall.",
  },
  {
    icon: ShieldAlert,
    title: "Watermarked Video Lessons",
    description:
      "Stream or upload recorded lessons with the student's phone number and ID moving across the video to deter screen recording.",
  },
  {
    icon: PackageCheck,
    title: "Tute & Handout Tracking",
    description:
      "Mark printed tute collection at the counter and track re-print or courier requests for students attending online.",
  },
];

export default function ScaleValueSection() {
  return (
    <section className="py-16 sm:py-20 bg-zinc-50 dark:bg-zinc-900/40 border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0D5C52] dark:text-emerald-400 font-mono mb-2">
            Built for every class size
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            From 30-student paper classes to 5,000-student halls
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Replace WhatsApp slip chasing, manual attendance registers, and unwatermarked video links with one practical system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {valueCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="surface-card rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <Icon className="w-5 h-5 text-[#0D5C52] dark:text-emerald-400 mb-3" />
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-white mb-1.5">
                    {card.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="surface-card rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-zinc-950 dark:text-white">
              Set up your first class in under 3 minutes
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              Free for up to 100 students. No credit card or hardware lock-in required.
            </p>
          </div>

          <a
            href="#login-card"
            className="w-full sm:w-auto min-h-[44px] px-5 text-sm font-medium rounded-lg text-white bg-[#E04818] hover:bg-[#c83e13] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <span>Create Tutor Account</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
