"use client";

import { useState, useEffect } from "react";
import {
  QrCode,
  ShieldCheck,
  CreditCard,
  Archive,
  CheckCircle2,
  XCircle,
  Smartphone,
  Play,
  Pause,
  RotateCcw,
  Check,
  Lock,
} from "lucide-react";

const sponsorshipModels = [
  {
    model: "Teacher-Sponsored",
    subtitle: "Tutor scholarship",
    tutorShare: "100% Waived",
    hallFee: "Paid by Tutor (LKR 450)",
    ledger: "Deducted from payout",
  },
  {
    model: "Institute-Funded",
    subtitle: "Merit scholarship",
    tutorShare: "Paid by Institute",
    hallFee: "100% Waived",
    ledger: "Covered by Institute",
  },
  {
    model: "50 / 50 Shared",
    subtitle: "Joint concession",
    tutorShare: "50% Waived",
    hallFee: "50% Waived",
    ledger: "Split settlement",
  },
];

export default function FeaturesGrid() {
  const [scanScenario, setScanScenario] = useState<"valid" | "flagged">("valid");
  const [scanResult, setScanResult] = useState<{
    status: "verified" | "flagged";
    name: string;
    id: string;
    subject: string;
    time: string;
  }>({
    status: "verified",
    name: "Kasun Sandaruwan",
    id: "STU-2026-0418",
    subject: "Combined Maths Theory (Hall A)",
    time: "08:14:22 AM",
  });

  const triggerScan = (type: "valid" | "flagged") => {
    setScanScenario(type);
    const timeStr = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    if (type === "valid") {
      setScanResult({
        status: "verified",
        name: "Kasun Sandaruwan",
        id: "STU-2026-0418",
        subject: "Combined Maths Theory (Hall A)",
        time: timeStr,
      });
    } else {
      setScanResult({
        status: "flagged",
        name: "Malith Fernando",
        id: "STU-2026-0912",
        subject: "Combined Maths Revision (Hall A)",
        time: timeStr,
      });
    }
  };

  const [isPlaying, setIsPlaying] = useState(true);
  const [watermarkPos, setWatermarkPos] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setWatermarkPos((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const watermarkCoords = [
    { top: "12%", left: "8%" },
    { top: "15%", right: "8%" },
    { bottom: "16%", right: "12%" },
    { bottom: "18%", left: "10%" },
  ];

  const archiveDays = 24;
  const [isRestored, setIsRestored] = useState(false);

  return (
    <section
      id="features"
      className="py-16 sm:py-20 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-mono uppercase tracking-wider text-[#0D5C52] dark:text-emerald-400 mb-2">
            Core Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Built for Sri Lankan Tuition Classes
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            International LMS tools miss what local halls actually need: gate barcode scanning, parent SMS alerts, free-card accounting, and watermarked video playback.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card rounded-xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-3 mb-3">
                <QrCode className="w-5 h-5 text-[#0D5C52] dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                    Hall Gate Barcode & QR Scanning
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                    Instant check-in + parent SMS alert
                  </p>
                </div>
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5 leading-relaxed">
                Plug in any USB or Bluetooth barcode scanner at the hall entrance. Checks monthly fee payment status immediately and sends an SMS to the parent.
              </p>

              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Test gate scan:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => triggerScan("valid")}
                      className={`min-h-[44px] px-3 text-xs font-medium rounded-lg border transition-colors ${
                        scanScenario === "valid"
                          ? "bg-[#0D5C52] text-white border-[#0D5C52]"
                          : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700"
                      }`}
                    >
                      Paid Card
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerScan("flagged")}
                      className={`min-h-[44px] px-3 text-xs font-medium rounded-lg border transition-colors ${
                        scanScenario === "flagged"
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700"
                      }`}
                    >
                      Unpaid Card
                    </button>
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-lg border ${
                    scanResult.status === "verified"
                      ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900"
                      : "bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-900"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        {scanResult.status === "verified" ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 font-mono">
                              Pass: Entry Allowed
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                            <span className="text-xs font-semibold uppercase tracking-wide text-red-700 dark:text-red-400 font-mono">
                              Flagged: Fee Unpaid
                            </span>
                          </>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {scanResult.name}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-zinc-500 truncate">
                        {scanResult.id} • {scanResult.subject}
                      </div>
                    </div>
                    <div className="text-right text-[11px] font-mono tabular-nums text-zinc-500 shrink-0">
                      <div>{scanResult.time}</div>
                      <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                        Gate #02
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between text-xs">
                    <span className="text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5 tabular-nums">
                      <Smartphone className="w-3.5 h-3.5 text-zinc-500" />
                      SMS: <span className="font-mono text-zinc-900 dark:text-zinc-200">071 **** 882</span>
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-zinc-600 dark:text-zinc-400">
                      Sent
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 font-mono flex items-center justify-between gap-2">
              <span>Works with USB & phone scanners</span>
              <span>Dialog BizSMS</span>
            </div>
          </div>

          <div className="surface-card rounded-xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-3 mb-3">
                <ShieldCheck className="w-5 h-5 text-[#0D5C52] dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                    Watermarked Video Streaming
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                    Moving phone watermark + single-device lock
                  </p>
                </div>
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5 leading-relaxed">
                Deter screen recording and Telegram sharing. Each student&apos;s mobile number and ID code moves across corners every 3 seconds during playback.
              </p>

              <div className="relative rounded-lg overflow-hidden border border-zinc-300 dark:border-zinc-700 bg-zinc-950 aspect-video flex flex-col justify-between p-3 select-none">
                <div className="flex items-center justify-between text-xs text-white/85 z-10 gap-2">
                  <span className="font-medium truncate">
                    A/L Physics 2026: Thermodynamics Unit 04
                  </span>
                  <span className="font-mono tabular-nums text-[11px] bg-white/10 px-1.5 py-0.5 rounded shrink-0">
                    1080p
                  </span>
                </div>

                <div
                  className="absolute z-20 transition-all duration-300 bg-black/70 border border-white/20 px-2.5 py-1 rounded text-white font-mono tabular-nums text-[11px] pointer-events-none"
                  style={watermarkCoords[watermarkPos] as React.CSSProperties}
                >
                  <span className="text-amber-400 font-semibold">077 481 2901</span> • STU-88219
                </div>

                <div className="my-auto text-center">
                  <div className="text-[11px] text-white/60 font-mono mb-1">
                    Encrypted HLS Stream
                  </div>
                  <div className="text-sm text-white/90 font-medium">
                    dQ = dU + dW • First Law
                  </div>
                </div>

                <div className="z-10 flex items-center justify-between pt-2 border-t border-white/10 text-white/80 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      aria-label={isPlaying ? "Pause preview" : "Play preview"}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center hover:text-white transition-colors"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <span className="font-mono tabular-nums text-[11px]">42:15 / 1:30:00</span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-mono tabular-nums">
                    <Lock className="w-3 h-3" />
                    <span>Device 1/1</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 font-mono flex items-center justify-between gap-2">
              <span>Single active login per student</span>
              <span>3s corner hop</span>
            </div>
          </div>

          <div className="surface-card rounded-xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-3 mb-3">
                <CreditCard className="w-5 h-5 text-[#0D5C52] dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                    Free Card & Scholarship Accounting
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                    Teacher-sponsored vs institute-funded cards
                  </p>
                </div>
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5 leading-relaxed">
                Track who absorbs the cost when issuing free cards to top performers or needy students, so monthly institute settlements stay accurate.
              </p>

              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                {sponsorshipModels.map((item) => (
                  <div
                    key={item.model}
                    className="p-3 bg-zinc-50/50 dark:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.model}
                      </div>
                      <div className="text-[11px] text-zinc-500">{item.subtitle}</div>
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 font-mono tabular-nums text-[11px]">
                      <div>
                        <span className="text-zinc-400 block sm:hidden">Tutor</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                          {item.tutorShare}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block sm:hidden">Hall Fee</span>
                        <span className="text-zinc-700 dark:text-zinc-300">{item.hallFee}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 font-mono flex items-center justify-between gap-2">
              <span>Monthly payout summary</span>
              <span>CSV / PDF export</span>
            </div>
          </div>

          <div className="surface-card rounded-xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start gap-3 mb-3">
                <Archive className="w-5 h-5 text-[#0D5C52] dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                    Safe Staff Archiving & Handover
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                    30-day recovery window with audit logs preserved
                  </p>
                </div>
              </div>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5 leading-relaxed">
                Prevent accidental loss of cashier receipts or attendance logs when staff rotate. Archived accounts stay recoverable for 30 days.
              </p>

              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center font-semibold text-xs font-mono shrink-0">
                      PK
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        Priyantha Kumara (Counter #03)
                      </div>
                      <div className="text-[11px] text-zinc-500 font-mono tabular-nums truncate">
                        Archived Oct 16, 2026
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium shrink-0">
                    {isRestored ? "Active" : `${archiveDays}d left`}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-zinc-500 mb-1">
                    <span>Grace Window</span>
                    <span>
                      {isRestored ? "Restored" : `${30 - archiveDays} / 30 days elapsed`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isRestored ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      style={{
                        width: isRestored ? "100%" : `${((30 - archiveDays) / 30) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-zinc-600 dark:text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Cash drawer balanced</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Receipts preserved</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsRestored(!isRestored)}
                    className="min-h-[44px] px-3.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isRestored ? "Re-archive Staff" : "Restore Staff Access"}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 font-mono flex items-center justify-between gap-2">
              <span>Role-based staff permissions</span>
              <span>Full receipt history</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
