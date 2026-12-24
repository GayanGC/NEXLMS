"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  QrCode,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  AlertCircle,
  Clock,
} from "lucide-react";

interface GateScanRecord {
  id: string;
  studentId: string;
  studentCode: string;
  fullName: string;
  parentPhone: string;
  classTitle: string;
  method: string;
  date: string;
  scannedAt: string;
  feeStatus: "PAID" | "FREE_CARD" | "DUE";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function maskPhone(phone: string): string {
  if (phone.length < 6) return phone;
  return `${phone.slice(0, 3)} **** ${phone.slice(-3)}`;
}

export default function AttendancePortalPage() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [scanInput, setScanInput] = useState("");
  const [recentScans, setRecentScans] = useState<GateScanRecord[]>([]);
  const [totalPresentToday, setTotalPresentToday] = useState(0);
  const [lastScan, setLastScan] = useState<GateScanRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const fetchRecentScans = useCallback(async (targetDate: string) => {
    const res = await fetch(`/api/attendance/scan?date=${encodeURIComponent(targetDate)}`, {
      cache: "no-store",
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to load gate scan log.");
    }
    return data as {
      recentScans: GateScanRecord[];
      totalPresentToday: number;
    };
  }, []);

  const reloadScans = useCallback(
    async (targetDate = date) => {
      setIsLoading(true);
      setScanError(null);
      try {
        const data = await fetchRecentScans(targetDate);
        setRecentScans(data.recentScans);
        setTotalPresentToday(data.totalPresentToday);
        if (data.recentScans.length > 0 && !lastScan) {
          setLastScan(data.recentScans[0]);
        }
      } catch (err) {
        setScanError(err instanceof Error ? err.message : "Network error loading gate scan log.");
      } finally {
        setIsLoading(false);
      }
    },
    [date, fetchRecentScans, lastScan]
  );

  useEffect(() => {
    let cancelled = false;
    fetchRecentScans(date)
      .then((data) => {
        if (cancelled) return;
        setRecentScans(data.recentScans);
        setTotalPresentToday(data.totalPresentToday);
        setLastScan(data.recentScans[0] ?? null);
      })
      .catch((err) => {
        if (cancelled) return;
        setScanError(err instanceof Error ? err.message : "Network error loading gate scan log.");
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [date, fetchRecentScans]);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = scanInput.trim();
    if (!code) return;

    setIsScanning(true);
    setScanError(null);
    try {
      const res = await fetch("/api/attendance/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentCode: code,
          date,
          method: "QR_SCAN",
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setScanError(data.error || "Scan rejected: Student not found.");
        return;
      }

      const scanned: GateScanRecord = data.scan;
      setLastScan(scanned);
      setScanInput("");
      setRecentScans((prev) => [scanned, ...prev.filter((item) => item.id !== scanned.id)].slice(0, 15));
      setTotalPresentToday((prev) =>
        recentScans.some((item) => item.id === scanned.id) ? prev : prev + 1
      );
    } catch {
      setScanError("Network error while recording gate scan.");
    } finally {
      setIsScanning(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Hardware Gate Scanner Terminal
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Scan student QR/barcode passes (`STU-XXXX`) or enter manually to mark live attendance.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Attendance date"
            className="px-3 py-1.5 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
          />
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void reloadScans(date)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Scanner Input & Last Scan Result */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
              USB / Bluetooth Scanner Ready
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {totalPresentToday} Present ({date})
            </span>
          </div>

          <form onSubmit={handleScanSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              autoFocus
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Scan or type STU-XXXX and press Enter..."
              disabled={isScanning}
              className="flex-1 px-3.5 py-2.5 text-sm font-mono uppercase rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0D5C52]"
            />
            <button
              type="submit"
              disabled={isScanning || !scanInput.trim()}
              className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-[#0D5C52] hover:bg-[#09433B] text-white transition-colors disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {isScanning ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check In"}
            </button>
          </form>

          {scanError && (
            <div className="p-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300 space-y-1">
              <div className="flex items-center gap-2 font-mono font-bold text-xs uppercase">
                <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                SCAN REJECTED
              </div>
              <div className="text-xs">{scanError}</div>
            </div>
          )}

          {lastScan ? (
            <div
              className={`p-4 rounded-xl border ${
                lastScan.feeStatus === "DUE"
                  ? "border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20"
                  : "border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex items-center gap-2 font-mono font-bold text-xs uppercase ${
                    lastScan.feeStatus === "DUE"
                      ? "text-amber-700 dark:text-amber-300"
                      : "text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  PASS: ENTRY GRANTED
                </div>

                <span
                  className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
                    lastScan.feeStatus === "PAID"
                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                      : lastScan.feeStatus === "FREE_CARD"
                        ? "bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300"
                        : "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  FEE: {lastScan.feeStatus.replace("_", " ")}
                </span>
              </div>

              <div className="flex items-center gap-3 mt-3">
                <div className="w-10 h-10 rounded-full bg-[#0D5C52] text-white font-mono font-bold text-sm flex items-center justify-center shrink-0">
                  {getInitials(lastScan.fullName)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-zinc-950 dark:text-white">
                    {lastScan.fullName}
                  </div>
                  <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    {lastScan.studentCode} • {lastScan.classTitle}
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-zinc-200/70 dark:border-zinc-800 text-xs flex justify-between font-mono text-zinc-600 dark:text-zinc-400">
                <span>Parent: {maskPhone(lastScan.parentPhone)}</span>
                <span>{lastScan.method}</span>
              </div>
            </div>
          ) : (
            !isLoading && (
              <div className="p-6 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400">
                Waiting for first student scan on {date}...
              </div>
            )
          )}
        </div>

        {/* Right: Recent Scan Log */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
              Recent Gate Check-Ins ({date})
            </h2>
            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
              Latest {recentScans.length}
            </span>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500 dark:text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin text-[#0D5C52] dark:text-emerald-400" />
              <span className="text-xs font-mono">Loading gate scan history...</span>
            </div>
          ) : recentScans.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <AlertCircle className="w-7 h-7 mx-auto text-zinc-400 dark:text-zinc-600" />
              <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                No scans recorded for {date}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Scan a student&apos;s `STU-XXXX` pass on the left to record attendance.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(scan.fullName)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-950 dark:text-white truncate">
                        {scan.fullName}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                        {scan.studentCode} • {scan.classTitle}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                        scan.feeStatus === "PAID"
                          ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400"
                          : scan.feeStatus === "FREE_CARD"
                            ? "bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300"
                            : "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      {scan.feeStatus.replace("_", " ")}
                    </span>
                    <div className="text-[10px] font-mono text-zinc-400 mt-0.5">
                      {new Date(scan.scannedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
