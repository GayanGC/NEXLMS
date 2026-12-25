"use client";

import { useState } from "react";
import {
  Users,
  Building2,
  Calculator,
  ArrowRight,
  TrendingDown,
} from "lucide-react";

function formatLKR(n: number) {
  return `LKR ${n.toLocaleString("en-US")}`;
}

export default function CalculatorSection() {
  const [studentCount, setStudentCount] = useState(450);
  const [isInstitute, setIsInstitute] = useState(false);

  const smsPerStudent = 4;
  const smsCostPerUnit = 1.25;
  const manualCashierCost = isInstitute ? 140000 : 45000;
  const manualHosting = studentCount > 1000 ? 65000 : 25000;

  const platformFee =
    studentCount <= 100
      ? 0
      : studentCount <= 500
        ? 4900
        : studentCount <= 2000
          ? 14900
          : 39900;

  const smsMonthly = Math.round(studentCount * smsPerStudent * smsCostPerUnit);
  const totalManual = manualCashierCost + manualHosting + smsMonthly;
  const totalNexLMS = platformFee + smsMonthly;
  const monthlySavings = totalManual - totalNexLMS;
  const savingsPct = Math.round((monthlySavings / totalManual) * 100);

  const planName =
    studentCount <= 100
      ? "Free Tier"
      : studentCount <= 500
        ? "Solo Tutor"
        : studentCount <= 2000
          ? "Growing Academy"
          : "Multi-Branch Institute";

  return (
    <section
      id="portal-preview"
      className="py-16 sm:py-20 bg-zinc-50 dark:bg-zinc-900/40 border-b border-zinc-200 dark:border-zinc-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#0D5C52] dark:text-emerald-400 mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>Cost Comparison</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Estimate Your Monthly Savings
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Compare manual counter overhead, separate video hosting, and paper card printing against running everything on NexLMS.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 surface-card rounded-xl p-5 sm:p-6">
            <div className="mb-6">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                <label
                  htmlFor="student-count-slider"
                  className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2"
                >
                  <Users className="w-4 h-4 text-zinc-500" />
                  <span>Active Students</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-xl font-bold text-zinc-950 dark:text-white">
                    {studentCount.toLocaleString()}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                    {planName}
                  </span>
                </div>
              </div>

              <input
                id="student-count-slider"
                type="range"
                min={30}
                max={5000}
                step={20}
                value={studentCount}
                onChange={(e) => setStudentCount(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none bg-zinc-200 dark:bg-zinc-800 cursor-pointer accent-[#0D5C52]"
              />

              <div className="flex justify-between text-[11px] font-mono tabular-nums text-zinc-500 mt-2">
                <span>30</span>
                <span>500</span>
                <span>2,000</span>
                <span>5,000+</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/80 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {isInstitute ? (
                  <Building2 className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0" />
                ) : (
                  <Users className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0" />
                )}
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {isInstitute ? "Multi-Teacher Institute" : "Solo Tuition Teacher"}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {isInstitute
                      ? "Shared reception & multi-hall counters"
                      : "Direct teacher ledger & private class"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsInstitute(!isInstitute)}
                className={`min-h-[44px] px-3.5 text-xs font-medium rounded-lg border transition-colors shrink-0 ${
                  isInstitute
                    ? "bg-[#0D5C52] text-white border-[#0D5C52]"
                    : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700"
                }`}
              >
                {isInstitute ? "Institute Mode" : "Solo Mode"}
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800 gap-2">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Gate SMS Alerts ({(smsPerStudent * studentCount).toLocaleString()} SMS)
                </span>
                <span className="font-mono tabular-nums font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">
                  {formatLKR(smsMonthly)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800 gap-2">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Separate Video Hosting (Manual)
                </span>
                <span className="font-mono tabular-nums text-red-600 dark:text-red-400 line-through shrink-0">
                  {formatLKR(manualHosting)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800 gap-2">
                <span className="text-zinc-600 dark:text-zinc-400">
                  Manual Counter & Card Printing
                </span>
                <span className="font-mono tabular-nums text-red-600 dark:text-red-400 line-through shrink-0">
                  {formatLKR(manualCashierCost)}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="surface-card rounded-xl p-5 sm:p-6 border-[#0D5C52]/40 dark:border-emerald-500/40">
              <div className="flex items-center gap-1.5 text-[#0D5C52] dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider font-mono mb-2">
                <TrendingDown className="w-4 h-4" />
                <span>Estimated Monthly Savings</span>
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-[#0D5C52] dark:text-emerald-400 mb-2">
                {formatLKR(monthlySavings)}
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Reduces monthly overhead by{" "}
                <span className="font-mono tabular-nums font-semibold text-zinc-900 dark:text-zinc-100">
                  {savingsPct}%
                </span>{" "}
                compared to separate manual tools.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="surface-card rounded-xl p-4">
                <div className="text-zinc-500 mb-1">Traditional Cost</div>
                <div className="text-base font-bold font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                  {formatLKR(totalManual)}
                </div>
              </div>
              <div className="surface-card rounded-xl p-4 border-[#0D5C52]/40 dark:border-emerald-500/40">
                <div className="text-[#0D5C52] dark:text-emerald-400 font-semibold mb-1">
                  With NexLMS
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                  {formatLKR(totalNexLMS)}
                </div>
              </div>
            </div>

            <a
              href="#login-card"
              className="w-full min-h-[44px] px-4 text-sm font-medium rounded-lg text-white bg-[#E04818] hover:bg-[#c83e13] transition-colors flex items-center justify-center gap-2"
            >
              <span>Start Free for {studentCount.toLocaleString()} Students</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
