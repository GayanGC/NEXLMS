"use client";

import { ShieldCheck, Eye, Fingerprint, Lock, MonitorX } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Fingerprint,
    title: "Verified Student Binding",
    desc: "Each student account is tied to their registered mobile number and student code before video access is unlocked.",
  },
  {
    step: "02",
    icon: Eye,
    title: "Moving Phone Watermark",
    desc: "A semi-transparent overlay showing the student's phone number and STU code shifts corners every 3 seconds during playback.",
  },
  {
    step: "03",
    icon: MonitorX,
    title: "Single-Device Session Lock",
    desc: "Logging in on a second phone or browser automatically signs out the earlier session to stop account sharing.",
  },
  {
    step: "04",
    icon: ShieldCheck,
    title: "Clear Leak Traceability",
    desc: "If a lecture is filmed with an external phone and shared online, the visible watermark identifies the exact student account.",
  },
];

export default function AntiPiracySection() {
  return (
    <section
      id="anti-piracy"
      className="py-16 sm:py-20 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#0D5C52] dark:text-emerald-400 mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Video Protection</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Keep Your Recorded Lessons Private
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Stop paid A/L recordings from circulating in public Telegram groups. Every playback session is watermarked and restricted to one active device.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="surface-card rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Icon className="w-5 h-5 text-[#0D5C52] dark:text-emerald-400" />
                    <span className="font-mono text-xs font-semibold tabular-nums text-zinc-400 dark:text-zinc-500">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-white mb-1.5">
                    {s.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="surface-card rounded-xl p-5 sm:p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white">
                3.0s
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Watermark corner hop interval
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white">
                1 Device
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Active playback session limit
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white">
                1080p
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Encrypted HLS video delivery
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-zinc-950 dark:text-white">
                NIC + Tel
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Bound to student profile
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
