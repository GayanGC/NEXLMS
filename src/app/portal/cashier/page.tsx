"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Search,
  Printer,
  Loader2,
  RefreshCw,
  X,
  Users,
} from "lucide-react";

interface CashierStudent {
  id: string;
  studentCode: string;
  fullName: string;
  parentName?: string | null;
  parentPhone: string;
  isFreeCard: boolean;
  class: {
    id: string;
    title: string;
    subject: string;
    grade: string;
    monthlyFee: number;
  };
  feeStatus: "PAID" | "DUE" | "FREE_CARD";
  paidAt: string | null;
  paidAmount: number | null;
}

interface CashierSummary {
  todayTotal: number;
  todayReceiptCount: number;
  monthTotal: number;
  monthPaidCount: number;
}

interface RecentReceipt {
  id: string;
  month: string;
  amount: number;
  paidAt: string | null;
  studentCode: string;
  studentName: string;
  classTitle: string;
}

interface PrintableReceipt {
  receiptNo: string;
  studentCode: string;
  studentName: string;
  classTitle: string;
  month: string;
  amount: number;
  paidAt: string | null;
  collectedBy: string;
}

export default function CashierPortalPage() {
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState<CashierStudent[]>([]);
  const [summary, setSummary] = useState<CashierSummary>({
    todayTotal: 0,
    todayReceiptCount: 0,
    monthTotal: 0,
    monthPaidCount: 0,
  });
  const [recentReceipts, setRecentReceipts] = useState<RecentReceipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<PrintableReceipt | null>(null);

  const fetchCashierData = useCallback(async (q: string, targetMonth: string) => {
    const params = new URLSearchParams({ month: targetMonth });
    if (q.trim()) {
      params.set("q", q.trim());
    }
    const res = await fetch(`/api/cashier/fees?${params.toString()}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to load cashier counter data.");
    }
    return data as {
      students: CashierStudent[];
      summary: CashierSummary;
      recentReceipts: RecentReceipt[];
    };
  }, []);

  const reloadCashierData = useCallback(
    async (q = searchQuery, targetMonth = month) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await fetchCashierData(q, targetMonth);
        setStudents(data.students);
        setSummary(data.summary);
        setRecentReceipts(data.recentReceipts);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Network error loading cashier counter."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [fetchCashierData, month, searchQuery]
  );

  useEffect(() => {
    let cancelled = false;
    fetchCashierData("", month)
      .then((data) => {
        if (cancelled) return;
        setStudents(data.students);
        setSummary(data.summary);
        setRecentReceipts(data.recentReceipts);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Network error loading cashier counter."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [fetchCashierData, month]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void reloadCashierData(searchQuery, month);
  };

  const handleCollectPayment = async (
    student: CashierStudent,
    nextStatus: "PAID" | "UNPAID" = "PAID"
  ) => {
    setProcessingId(student.id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch("/api/cashier/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          classId: student.class.id,
          month,
          amount: student.isFreeCard ? 0 : student.class.monthlyFee,
          status: nextStatus,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Failed to process fee payment.");
        return;
      }

      setSuccessMessage(data.message);
      if (data.receipt) {
        setActiveReceipt(data.receipt);
      }
      await reloadCashierData(searchQuery, month);
    } catch {
      setErrorMessage("Network error while recording payment.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Cashier Counter & Door Fee Drawer
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Search students by code or name, collect monthly class fees, and issue printable receipts.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Fee collection month"
            className="px-3 py-1.5 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
          />
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void reloadCashierData(searchQuery, month)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Banners */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-xs sm:text-sm flex items-center justify-between gap-2.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs font-mono underline hover:no-underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <span>Today&apos;s Door Cash Collected</span>
            <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {isLoading ? "—" : `LKR ${summary.todayTotal.toLocaleString("en-LK")}`}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            {summary.todayReceiptCount} receipt{summary.todayReceiptCount === 1 ? "" : "s"} issued today
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <span>Month Total Settled ({month})</span>
            <Receipt className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-950 dark:text-white mt-1 tabular-nums">
            {isLoading ? "—" : `LKR ${summary.monthTotal.toLocaleString("en-LK")}`}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            {summary.monthPaidCount} paid student{summary.monthPaidCount === 1 ? "" : "s"}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400">
            <span>Matching Students</span>
            <Users className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-zinc-950 dark:text-white mt-1 tabular-nums">
            {isLoading ? "—" : students.length}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            Showing up to 25 results
          </div>
        </div>
      </div>

      {/* Main Grid: Search + Collect | Recent Receipts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Student Search & Fee Collection */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by STU-XXXX code, student name, or phone..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C52]"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-xs sm:text-sm font-medium rounded-xl bg-[#0D5C52] hover:bg-[#09433B] text-white transition-colors disabled:opacity-50"
            >
              Search
            </button>
          </form>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-[#0D5C52] dark:text-emerald-400" />
              <span className="text-xs font-mono">Loading student fee records...</span>
            </div>
          ) : students.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Users className="w-8 h-8 mx-auto text-zinc-400 dark:text-zinc-600" />
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                No matching students found
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Try searching with a different student name or `STU-XXXX` code.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {students.map((student) => (
                <div
                  key={student.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-zinc-950 dark:text-white">
                        {student.fullName}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[11px] border border-zinc-200 dark:border-zinc-700">
                        {student.studentCode}
                      </span>
                      {student.feeStatus === "PAID" && (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-mono text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800">
                          PAID
                        </span>
                      )}
                      {student.feeStatus === "FREE_CARD" && (
                        <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 font-mono text-[11px] font-semibold border border-sky-200 dark:border-sky-800">
                          FREE CARD
                        </span>
                      )}
                      {student.feeStatus === "DUE" && (
                        <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 font-mono text-[11px] font-semibold border border-amber-200 dark:border-amber-800">
                          DUE
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {student.class.title} • Monthly Fee: LKR{" "}
                      {student.class.monthlyFee.toLocaleString("en-LK")} • Parent:{" "}
                      {student.parentPhone}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {student.feeStatus === "PAID" ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveReceipt({
                              receiptNo: `RCP-${student.id.slice(-6).toUpperCase()}`,
                              studentCode: student.studentCode,
                              studentName: student.fullName,
                              classTitle: student.class.title,
                              month,
                              amount: student.paidAmount ?? student.class.monthlyFee,
                              paidAt: student.paidAt,
                              collectedBy: "Cashier Counter",
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Receipt
                        </button>
                        <button
                          type="button"
                          disabled={processingId === student.id}
                          onClick={() => void handleCollectPayment(student, "UNPAID")}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-50"
                        >
                          Revert
                        </button>
                      </>
                    ) : student.feeStatus === "FREE_CARD" ? (
                      <span className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
                        Exempt (Free Card)
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={processingId === student.id}
                        onClick={() => void handleCollectPayment(student, "PAID")}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0D5C52] hover:bg-[#09433B] text-white shadow-sm transition-colors disabled:opacity-50"
                      >
                        {processingId === student.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        Collect LKR {student.class.monthlyFee.toLocaleString("en-LK")}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Today's Recent Receipts */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
              Today&apos;s Receipts
            </h2>
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              Latest {recentReceipts.length}
            </span>
          </div>

          {recentReceipts.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
              No cash receipts recorded today yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentReceipts.map((rcp) => (
                <div
                  key={rcp.id}
                  className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {rcp.studentName}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                      {rcp.studentCode} • {rcp.classTitle}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                      LKR {rcp.amount.toLocaleString("en-LK")}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400">
                      {rcp.paidAt
                        ? new Date(rcp.paidAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : rcp.month}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Printable Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  NexLMS Official Fee Receipt
                </div>
                <div className="text-base font-bold font-mono text-zinc-950 dark:text-white">
                  {activeReceipt.receiptNo}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Student:</span>
                <span className="font-semibold text-zinc-950 dark:text-white">
                  {activeReceipt.studentName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Student Code:</span>
                <span className="text-zinc-900 dark:text-zinc-100">{activeReceipt.studentCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Class:</span>
                <span className="text-zinc-900 dark:text-zinc-100">{activeReceipt.classTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">Month:</span>
                <span className="text-zinc-900 dark:text-zinc-100">{activeReceipt.month}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-dashed border-zinc-200 dark:border-zinc-800 text-sm font-bold">
                <span className="text-zinc-700 dark:text-zinc-300">Amount Paid:</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  LKR {activeReceipt.amount.toLocaleString("en-LK")}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400 pt-1">
                <span>Collected By: {activeReceipt.collectedBy}</span>
                <span>
                  {activeReceipt.paidAt
                    ? new Date(activeReceipt.paidAt).toLocaleString()
                    : "Just now"}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0D5C52] hover:bg-[#09433B] text-white"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
