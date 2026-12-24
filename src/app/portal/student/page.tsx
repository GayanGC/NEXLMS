"use client";

import { useCallback, useEffect, useState } from "react";
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  GraduationCap,
} from "lucide-react";

interface StudentProfile {
  id: string;
  studentCode: string;
  fullName: string;
  parentName?: string | null;
  parentPhone: string;
  isFreeCard: boolean;
  instituteName: string;
  class: {
    id: string;
    title: string;
    subject: string;
    grade: string;
    monthlyFee: number;
    scheduleText: string;
    activeNotice?: string | null;
    enableTutes: boolean;
  };
}

interface AttendanceSummary {
  presentCount: number;
  totalClasses: number;
  rate: number;
  recent: Array<{
    id: string;
    date: string;
    status: string;
    method: string;
  }>;
}

interface ExamResult {
  examId: string;
  title: string;
  examDate: string;
  maxMarks: number;
  marksObtained: number | null;
  isAbsent: boolean;
  remarks: string;
  percentage: number | null;
  grade: string;
  classAverage: number;
  rank: number | null;
  totalParticipants: number;
}

interface StudentTute {
  id: string;
  title: string;
  month: string;
  fileUrl: string;
  accessStatus: string;
}

interface AvailableStudentOption {
  studentCode: string;
  fullName: string;
  classTitle: string;
}

interface DashboardResponse {
  currentMonth: string;
  qrPayload: string;
  feeStatus: "PAID" | "FREE_CARD" | "DUE";
  student: StudentProfile | null;
  attendance?: AttendanceSummary;
  exams?: ExamResult[];
  tutes?: StudentTute[];
  availableStudents?: AvailableStudentOption[];
}

export default function StudentPortalPage() {
  const [selectedCode, setSelectedCode] = useState("");
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchDashboard = useCallback(async (studentCode?: string) => {
    const query = studentCode ? `?studentCode=${encodeURIComponent(studentCode)}` : "";
    const res = await fetch(`/api/student/dashboard${query}`, { cache: "no-store" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Failed to load student dashboard.");
    }
    return json as DashboardResponse;
  }, []);

  const reloadDashboard = useCallback(
    async (studentCode = selectedCode) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const result = await fetchDashboard(studentCode || undefined);
        setData(result);
        if (result.student && !selectedCode) {
          setSelectedCode(result.student.studentCode);
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Network error loading student dashboard."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [fetchDashboard, selectedCode]
  );

  useEffect(() => {
    let cancelled = false;
    fetchDashboard(selectedCode || undefined)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        if (result.student && !selectedCode) {
          setSelectedCode(result.student.studentCode);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Network error loading student dashboard."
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
  }, [fetchDashboard, selectedCode]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const student = data?.student ?? null;
  const availableStudents = data?.availableStudents ?? [];
  const attendance = data?.attendance ?? { presentCount: 0, totalClasses: 0, rate: 0, recent: [] };
  const exams = data?.exams ?? [];
  const tutes = data?.tutes ?? [];
  const feeStatus = data?.feeStatus ?? "DUE";

  return (
    <div className="space-y-6 sm:space-y-8 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Student Learning Dashboard & Digital Pass
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Your digital gate entry pass, attendance history, exam results, and class tutes.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {availableStudents.length > 0 && (
            <select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              aria-label="Select student preview"
              className="px-3 py-1.5 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 max-w-[230px]"
            >
              {availableStudents.map((opt) => (
                <option key={opt.studentCode} value={opt.studentCode}>
                  {opt.studentCode} — {opt.fullName}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void reloadDashboard(selectedCode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Banner */}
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

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-500 dark:text-zinc-400">
          <Loader2 className="w-7 h-7 animate-spin text-[#0D5C52] dark:text-emerald-400" />
          <span className="text-xs font-mono">Loading student profile & pass...</span>
        </div>
      ) : !student ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-10 text-center space-y-2 shadow-sm">
          <GraduationCap className="w-9 h-9 mx-auto text-zinc-400 dark:text-zinc-600" />
          <div className="text-sm font-semibold text-zinc-950 dark:text-white">
            No student profile linked yet
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
            Once a student is enrolled in this institute, their digital gate pass, attendance, exam marks, and tutes will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Class Notice Banner if present */}
          {student.class.activeNotice && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div>
                <span className="font-semibold">Class Notice: </span>
                <span>{student.class.activeNotice}</span>
              </div>
            </div>
          )}

          {/* Top Grid: Digital Gate Pass + Attendance Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Digital Passcard */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Digital Gate Pass
                  </span>
                  <div className="text-base font-bold text-zinc-950 dark:text-white mt-0.5">
                    {student.fullName}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {student.class.title} • {student.instituteName}
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded font-mono text-[11px] font-bold shrink-0 ${
                    feeStatus === "PAID"
                      ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400"
                      : feeStatus === "FREE_CARD"
                        ? "bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300"
                        : "bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {feeStatus.replace("_", " ")} ({data?.currentMonth})
                </span>
              </div>

              <div className="flex flex-col items-center p-5 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/70 dark:bg-zinc-950/50 mb-4">
                <QrCode className="w-28 h-28 text-zinc-900 dark:text-zinc-100" />
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-sm font-bold font-mono tracking-wider text-zinc-950 dark:text-white">
                    {data?.qrPayload}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode(data?.qrPayload ?? "")}
                    aria-label="Copy student code"
                    className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono text-center">
                {student.class.scheduleText} • Show this code at the hall turnstile
              </div>
            </div>

            {/* Attendance Rate & Recent History */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
                  Attendance Summary
                </span>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {attendance.rate}% ({attendance.presentCount}/{attendance.totalClasses})
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-[#0D5C52] dark:bg-emerald-500 transition-all"
                  style={{ width: `${attendance.rate}%` }}
                />
              </div>

              {attendance.recent.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  No attendance sessions recorded yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {attendance.recent.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 flex items-center justify-between text-xs"
                    >
                      <div className="font-mono text-zinc-800 dark:text-zinc-200">{rec.date}</div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-zinc-400">{rec.method}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            rec.status === "PRESENT"
                              ? "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400"
                              : "bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400"
                          }`}
                        >
                          {rec.status === "PRESENT" && <CheckCircle2 className="w-3 h-3" />}
                          {rec.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Grid: Exam Results + Downloadable Tutes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Exam Results */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
                  Exam Results & Class Ranks
                </h2>
                <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  {exams.length} exam{exams.length === 1 ? "" : "s"}
                </span>
              </div>

              {exams.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  No exams published for this class yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {exams.map((exam) => (
                    <div
                      key={exam.examId}
                      className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white truncate">
                          {exam.title}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {exam.examDate} • Class Avg: {exam.classAverage}/{exam.maxMarks}
                          {exam.rank !== null &&
                            ` • Rank #${exam.rank}/${exam.totalParticipants}`}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold font-mono text-zinc-950 dark:text-white">
                          {exam.isAbsent
                            ? "ABSENT"
                            : exam.marksObtained !== null
                              ? `${exam.marksObtained}/${exam.maxMarks}`
                              : "Pending"}
                        </div>
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] font-bold mt-0.5">
                          Grade: {exam.grade}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Downloadable Tutes */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
                  Digital Tutes & Notes
                </h2>
                <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  {tutes.length} file{tutes.length === 1 ? "" : "s"}
                </span>
              </div>

              {tutes.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  No digital tutes uploaded for {student.class.title} yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tutes.map((tute) => (
                    <div
                      key={tute.id}
                      className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white truncate">
                          {tute.title}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {tute.month} • Status: {tute.accessStatus}
                        </div>
                      </div>

                      <a
                        href={tute.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#0D5C52] hover:bg-[#09433B] text-white shrink-0 transition-colors"
                      >
                        Open
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
