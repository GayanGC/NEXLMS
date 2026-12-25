"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Calendar,
  DollarSign,
  Download,
  AlertTriangle,
  Clock,
  MessageSquare,
  BookOpen,
  User,
  Plus,
  X,
  Loader2,
  Lock,
  Award,
  Printer,
  TrendingUp,
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { ToastBanner, ToastState } from "@/components/ui/ToastBanner";
import { Modal } from "@/components/ui/Modal";

interface PublicStudentMeta {
  studentName: string;
  studentCode: string;
  classTitle: string;
  instituteName: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: "PRESENT" | "ABSENT";
  method: string;
}

interface FeePayment {
  id: string;
  month: string;
  amount: number;
  status: "PAID" | "UNPAID";
  paidAt?: string | null;
}

interface ClassTute {
  id: string;
  title: string;
  month: string;
  fileUrl: string;
}

interface Appointment {
  id: string;
  initiatedBy: "PARENT" | "TEACHER";
  requestedDate: string;
  confirmedDate?: string | null;
  confirmedTime?: string | null;
  reason: string;
  teacherNote?: string | null;
  status: "PENDING" | "APPROVED" | "RESCHEDULED" | "COMPLETED";
}

interface TuteRequest {
  id: string;
  tuteId: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

interface ExamResult {
  examId: string;
  title: string;
  examDate: string;
  maxMarks: number;
  marksObtained: number | null;
  isAbsent: boolean;
  remarks?: string | null;
  percentage: number | null;
  grade: string;
  classAverage: number;
  rank: number | null;
  totalParticipants: number;
}

interface VerifiedData {
  student: {
    id: string;
    fullName: string;
    studentCode: string;
    parentName?: string | null;
    parentPhone: string;
    isFreeCard: boolean;
  };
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
  attendance: AttendanceRecord[];
  fees: FeePayment[];
  tutes: ClassTute[];
  appointments: Appointment[];
  tuteRequests: TuteRequest[];
  examResults?: ExamResult[];
}

function getGradeColor(grade: string) {
  switch (grade) {
    case "A":
      return "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800";
    case "B":
      return "bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800";
    case "C":
      return "bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800";
    case "S":
      return "bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-800";
    case "W":
      return "bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800";
    case "AB":
      return "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700";
    default:
      return "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700";
  }
}

export default function ParentPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
          <div className="flex flex-col items-center gap-3 text-zinc-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#0D5C52]" />
            <span className="text-xs font-mono">Loading student portal...</span>
          </div>
        </div>
      }
    >
      <ParentPortalContent />
    </Suspense>
  );
}

function ParentPortalContent() {
  const params = useParams();
  const studentCode = ((params?.studentCode as string) || "").toUpperCase();

  const [meta, setMeta] = useState<PublicStudentMeta | null>(null);
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaError, setMetaError] = useState<string | null>(null);

  // Verification state
  const [last4Phone, setLast4Phone] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifiedData, setVerifiedData] = useState<VerifiedData | null>(null);

  // Modals state
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [appDate, setAppDate] = useState(() =>
    new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0]
  );
  const [appReason, setAppReason] = useState("");
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);

  const [isTuteModalOpen, setIsTuteModalOpen] = useState(false);
  const [selectedTuteId, setSelectedTuteId] = useState("");
  const [tuteReason, setTuteReason] = useState("");
  const [isSubmittingTute, setIsSubmittingTute] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const showToast = (message: string, variant: "success" | "error" | "info" = "success") => {
    setToast({ message, variant });
    setTimeout(() => setToast(null), 3500);
  };

  // Load public student meta
  useEffect(() => {
    async function loadMeta() {
      setMetaLoading(true);
      setMetaError(null);
      try {
        const res = await fetch(`/api/parent/${studentCode}`);
        const data = await res.json();
        if (data.success) {
          setMeta(data);
        } else {
          setMetaError(data.error || "Student code not found");
        }
      } catch {
        setMetaError("Network error loading student details");
      } finally {
        setMetaLoading(false);
      }
    }
    loadMeta();
  }, [studentCode]);

  // Check sessionStorage for verified session flag
  useEffect(() => {
    if (!studentCode) return;
    try {
      const savedPin = sessionStorage.getItem(`parent_verified_${studentCode}`);
      if (savedPin) {
        queueMicrotask(() => {
          setLast4Phone(savedPin);
          setIsVerifying(true);
        });
        fetch(`/api/parent/${studentCode}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "VERIFY",
            last4Phone: savedPin,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.success && data.verified) {
              setVerifiedData(data);
            } else {
              sessionStorage.removeItem(`parent_verified_${studentCode}`);
            }
          })
          .catch(() => {})
          .finally(() => {
            setIsVerifying(false);
          });
      }
    } catch {
      // Safe fallback
    }
  }, [studentCode]);

  // Handle Parent 4-Digit Verification
  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (last4Phone.length !== 4) {
      setVerifyError("Please enter exactly 4 digits");
      return;
    }
    setVerifyError(null);
    setIsVerifying(true);

    try {
      const res = await fetch(`/api/parent/${studentCode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY",
          last4Phone,
        }),
      });

      const data = await res.json();
      if (data.success && data.verified) {
        setVerifiedData(data);
        try {
          sessionStorage.setItem(`parent_verified_${studentCode}`, last4Phone);
        } catch {}
      } else {
        setVerifyError(data.error || "Verification failed. The 4 digits do not match.");
      }
    } catch {
      setVerifyError("Error connecting to server. Please retry.");
    } finally {
      setIsVerifying(false);
    }
  }

  // Submit Parent Appointment Request
  async function handleAppointmentRequest(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmittingApp(true);
    try {
      const res = await fetch(`/api/parent/${studentCode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "APPOINTMENT_REQUEST",
          last4Phone,
          requestedDate: appDate,
          reason: appReason,
        }),
      });
      const data = await res.json();
      if (data.success && data.appointment) {
        setVerifiedData((prev) =>
          prev
            ? { ...prev, appointments: [data.appointment, ...prev.appointments] }
            : prev
        );
        setIsAppointmentModalOpen(false);
        setAppReason("");
        showToast("Consultation request submitted to teacher.");
      } else {
        showToast(data.error || "Failed to submit request", "error");
      }
    } catch {
      showToast("Error submitting request", "error");
    } finally {
      setIsSubmittingApp(false);
    }
  }

  // Submit Absentee Tute Request
  async function handleTuteRequest(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmittingTute(true);
    try {
      const res = await fetch(`/api/parent/${studentCode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TUTE_REQUEST",
          last4Phone,
          tuteId: selectedTuteId,
          reason: tuteReason,
        }),
      });
      const data = await res.json();
      if (data.success && data.request) {
        setVerifiedData((prev) =>
          prev
            ? { ...prev, tuteRequests: [data.request, ...prev.tuteRequests] }
            : prev
        );
        setIsTuteModalOpen(false);
        setTuteReason("");
        showToast("Tutorial access request submitted for approval.");
      } else {
        showToast(data.error || "Failed to submit tutorial request", "error");
      }
    } catch {
      showToast("Error submitting tutorial request", "error");
    } finally {
      setIsSubmittingTute(false);
    }
  }

  if (metaLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-zinc-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#0D5C52]" />
          <span className="text-xs font-mono">Loading student portal...</span>
        </div>
      </div>
    );
  }

  if (metaError || !meta) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <XCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h1 className="text-lg font-bold text-zinc-950 dark:text-white">
            Student Record Not Found
          </h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {metaError || "The student code does not match any registered student."}
          </p>
        </div>
      </div>
    );
  }

  // STEP 1: VERIFICATION SCREEN (If unverified)
  if (!verifiedData) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4 relative">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-md space-y-6">
          {/* Logo / Brand Header */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300 text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{meta.instituteName || "NexLMS"} Secured Portal</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Parent & Student Access
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {meta.studentName} ({meta.studentCode}) • {meta.classTitle}
            </p>
          </div>

          <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
                Parent Verification
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Enter the <strong>last 4 digits</strong> of your registered parent mobile number.
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
              {verifyError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-700 dark:text-red-300">
                  {verifyError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Last 4 Digits of Mobile Number
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  pattern="\d{4}"
                  required
                  placeholder="••••"
                  value={last4Phone}
                  onChange={(e) => setLast4Phone(e.target.value.replace(/\D/g, ""))}
                  className="w-full min-h-[44px] text-center tracking-[0.75em] text-lg font-mono tabular-nums px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C52]"
                />
                <div className="text-[11px] text-zinc-500 text-center mt-1.5 tabular-nums">
                  Example: for 077 123 4567, enter 4567
                </div>
              </div>

              <button
                type="submit"
                disabled={isVerifying || last4Phone.length !== 4}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#0D5C52] hover:bg-[#09433c] text-white text-xs sm:text-sm font-medium rounded-lg disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
              >
                {isVerifying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>Unlock Child Portal</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // STEP 2: VERIFIED FULL DASHBOARD
  const urgentSummons = verifiedData.appointments.filter(
    (a) => a.initiatedBy === "TEACHER" && a.status !== "COMPLETED"
  );

  const presentAttendance = verifiedData.attendance.filter((a) => a.status === "PRESENT").length;
  const attendanceRate =
    verifiedData.attendance.length > 0
      ? Math.round((presentAttendance / verifiedData.attendance.length) * 100)
      : 100;

  const exams = verifiedData.examResults || [];
  const completedExams = exams.filter((e) => !e.isAbsent && e.marksObtained !== null);
  const averagePercentage =
    completedExams.length > 0
      ? Math.round(
          completedExams.reduce((acc, curr) => acc + (curr.percentage || 0), 0) /
            completedExams.length
        )
      : null;
  const highestScore =
    completedExams.length > 0
      ? Math.max(...completedExams.map((e) => e.percentage || 0))
      : null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="font-bold text-sm tracking-tight text-zinc-950 dark:text-white">
              NexLMS Parent Portal
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
              {verifiedData.student.studentCode}
            </span>
            <ThemeToggle />
          </div>
        </div>

        {/* Student & Class Banner */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {verifiedData.student.fullName}
              </h1>
              {verifiedData.student.isFreeCard && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                  Scholarship Free Card
                </span>
              )}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {verifiedData.class.title} • {verifiedData.class.grade} ({verifiedData.class.subject})
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-300 flex items-center gap-2 mt-2">
              <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>{verifiedData.class.scheduleText}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:self-center flex-wrap print:hidden">
            <button
              onClick={() => window.print()}
              className="min-h-[44px] px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 text-zinc-800 dark:text-zinc-200 text-xs font-medium rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>Print Report</span>
            </button>
            <button
              onClick={() => setIsAppointmentModalOpen(true)}
              className="min-h-[44px] px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 text-zinc-800 dark:text-zinc-200 text-xs font-medium rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0D5C52] dark:text-emerald-400" />
              <span>Request Meeting</span>
            </button>
          </div>
        </div>

        {/* URGENT TEACHER SUMMONS ALERT BANNER */}
        {urgentSummons.length > 0 && (
          <div className="space-y-3 print:hidden">
            {urgentSummons.map((summon) => (
              <div
                key={summon.id}
                className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs space-y-2 shadow-sm"
              >
                <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>URGENT TEACHER SUMMONS NOTICE</span>
                </div>
                <div className="text-rose-950 dark:text-rose-200 font-medium">
                  {summon.reason}
                </div>
                <div className="text-rose-800 dark:text-rose-300 font-mono text-[11px]">
                  Scheduled Date: <strong>{summon.confirmedDate || summon.requestedDate}</strong> @ <strong>{summon.confirmedTime || "Class Hall"}</strong>
                </div>
                {summon.teacherNote && (
                  <div className="p-2.5 rounded-lg bg-white/70 dark:bg-zinc-900/60 border border-rose-200 dark:border-rose-900/40 text-zinc-800 dark:text-zinc-200">
                    <strong>Teacher Instructions:</strong> {summon.teacherNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ACTIVE CLASS BROADCAST NOTICE */}
        {verifiedData.class.activeNotice && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs flex items-start gap-3 print:hidden">
            <MessageSquare className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <strong className="text-amber-900 dark:text-amber-200">Class Announcement:</strong>
              <div className="text-amber-800 dark:text-amber-300 leading-relaxed">
                {verifiedData.class.activeNotice}
              </div>
            </div>
          </div>
        )}

        {/* ACADEMIC PERFORMANCE & STUDENT REPORT CARD */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-[#0D5C52] dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                  Academic Performance & Report Card
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Continuous evaluations, term assessments & class rank tracking
                </p>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="self-start sm:self-auto min-h-[44px] px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-medium rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center gap-2 transition-colors print:hidden"
            >
              <Printer className="w-4 h-4 text-zinc-500" />
              <span>Print Progress Report</span>
            </button>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800/80 space-y-1">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Overall Average
              </span>
              <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
                {averagePercentage !== null ? `${averagePercentage}%` : "—"}
              </div>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block">
                {completedExams.length} evaluation{completedExams.length !== 1 ? "s" : ""} counted
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800/80 space-y-1">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Highest Score
              </span>
              <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
                {highestScore !== null ? `${highestScore}%` : "—"}
              </div>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block">
                Best individual test
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800/80 space-y-1">
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Completed Tests
              </span>
              <div className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-zinc-900 dark:text-zinc-100 tabular-nums">
                {completedExams.length} / {exams.length}
              </div>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block">
                {exams.filter((e) => e.isAbsent).length > 0
                  ? `${exams.filter((e) => e.isAbsent).length} absent`
                  : "All tests attended"}
              </span>
            </div>
          </div>

          {/* Exam Table / Cards */}
          {exams.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-zinc-50/50 dark:bg-zinc-800/20 border border-dashed border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                No Exam Marks Published Yet
              </p>
              <p className="text-[11px] text-zinc-400 max-w-sm mx-auto">
                Test evaluation records and term rankings will appear here as soon as they are graded and released by the tutor.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Evaluation Breakdown
              </h3>
              <div className="md:hidden divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                {exams.map((res) => (
                  <div key={res.examId} className="p-3.5 bg-white dark:bg-zinc-900 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {res.title}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-zinc-500">
                          {res.examDate}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold font-mono border shrink-0 ${getGradeColor(
                          res.grade
                        )}`}
                      >
                        Grade {res.grade}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums pt-1">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {res.isAbsent ? "ABSENT" : `${res.marksObtained} / ${res.maxMarks}`}
                        {res.percentage !== null && !res.isAbsent ? ` (${Math.round(res.percentage)}%)` : ""}
                      </span>
                      <span className="text-zinc-500">
                        {res.rank ? `Rank #${res.rank}/${res.totalParticipants}` : `Avg ${res.classAverage}%`}
                      </span>
                    </div>
                    {res.remarks && (
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        &ldquo;{res.remarks}&rdquo;
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                      <th className="py-2.5 pr-4">Exam / Test</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Score</th>
                      <th className="py-2.5 px-3">Grade</th>
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 pl-3">Class Avg</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                    {exams.map((res) => {
                      const diff =
                        res.percentage !== null && res.classAverage !== null
                          ? Math.round(res.percentage - res.classAverage)
                          : null;
                      return (
                        <tr key={res.examId} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {res.title}
                            </div>
                            {res.remarks && (
                              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 italic mt-0.5">
                                &quot;{res.remarks}&quot;
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                            {res.examDate}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {res.isAbsent ? (
                              <span className="font-mono text-zinc-400 font-bold">AB</span>
                            ) : (
                              <div className="font-mono tabular-nums">
                                <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                                  {res.marksObtained}
                                </span>
                                <span className="text-zinc-400 text-[11px]"> / {res.maxMarks}</span>
                                {res.percentage !== null && (
                                  <span className="text-[10px] text-zinc-500 block">
                                    {Math.round(res.percentage)}%
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-1 rounded-md text-[11px] font-bold font-mono border ${getGradeColor(
                                res.grade
                              )}`}
                            >
                              Grade {res.grade}
                            </span>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {res.rank ? (
                              <div className="inline-flex items-center gap-1 font-mono font-bold text-xs text-zinc-900 dark:text-zinc-100">
                                <span>#{res.rank}</span>
                                <span className="text-zinc-400 font-normal text-[10px]">
                                  of {res.totalParticipants}
                                </span>
                              </div>
                            ) : (
                              <span className="text-zinc-400 font-mono text-[11px]">—</span>
                            )}
                          </td>
                          <td className="py-3 pl-3 whitespace-nowrap">
                            <div className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                              {res.classAverage}%
                            </div>
                            {diff !== null && (
                              <span
                                className={`text-[10px] font-mono font-medium ${
                                  diff >= 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-rose-600 dark:text-rose-400"
                                }`}
                              >
                                {diff >= 0 ? `+${diff}%` : `${diff}%`}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* 2-COLUMN SECTION: ATTENDANCE & FEES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* SECTION 1: ATTENDANCE */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-zinc-950 dark:text-white">
                  Gate Attendance History
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 tabular-nums">
                {attendanceRate}% Present
              </span>
            </div>

            {verifiedData.attendance.length === 0 ? (
              <div className="p-6 text-center text-zinc-400 text-xs font-mono">
                No attendance recorded yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {verifiedData.attendance.map((rec) => {
                  const isPresent = rec.status === "PRESENT";
                  return (
                    <div
                      key={rec.id}
                      className="p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs"
                    >
                      <div className="font-mono text-zinc-700 dark:text-zinc-300 tabular-nums">
                        {rec.date}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          isPresent
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300"
                            : "bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300"
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION 2: MONTHLY FEE CARDS */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#FF5A26]" />
                <h2 className="text-sm font-bold text-zinc-950 dark:text-white">
                  Monthly Fee Status
                </h2>
              </div>
              <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                Rs. {verifiedData.class.monthlyFee.toLocaleString()} / mo
              </span>
            </div>

            {verifiedData.fees.length === 0 ? (
              <div className="p-6 text-center text-zinc-400 text-xs font-mono">
                No fee billing records available.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {verifiedData.fees.map((fee) => {
                  const isPaid = fee.status === "PAID";
                  return (
                    <div
                      key={fee.id}
                      className="p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                          {fee.month}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                          Rs. {fee.amount.toLocaleString()}
                        </div>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-lg text-xs font-mono font-bold ${
                          isPaid
                            ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300"
                            : "bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300"
                        }`}
                      >
                        {isPaid ? "✓ PAID" : "PAYMENT DUE"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* SECTION 3: CLASS TUTES & WORKSHEETS */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
                Lesson Tutorials & Worksheets ({verifiedData.tutes.length})
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Download tutorial PDFs or request access if your child was absent.
              </p>
            </div>

            <button
              onClick={() => {
                if (verifiedData.tutes.length > 0) {
                  setSelectedTuteId(verifiedData.tutes[0].id);
                }
                setIsTuteModalOpen(true);
              }}
              className="min-h-[40px] px-3.5 py-1.5 bg-[#0D5C52] hover:bg-[#09433c] text-white text-xs font-medium rounded-xl shadow-sm flex items-center gap-1.5 self-start sm:self-auto transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Request Missed Lesson Tute</span>
            </button>
          </div>

          {verifiedData.tutes.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 text-xs border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
              No digital worksheets published for this class yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {verifiedData.tutes.map((tute) => {
                const request = verifiedData.tuteRequests.find((r) => r.tuteId === tute.id);
                return (
                  <div
                    key={tute.id}
                    className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-mono font-medium text-zinc-500">
                        {tute.month}
                      </span>
                      <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                        {tute.title}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                      <a
                        href={tute.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[36px] px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 text-zinc-900 dark:text-zinc-100 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-[#0D5C52] dark:text-emerald-400" />
                        <span>Download PDF</span>
                      </a>

                      {request && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            request.status === "APPROVED"
                              ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300"
                              : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300"
                          }`}
                        >
                          Request: {request.status}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 4: CONSULTATION REQUESTS */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0D5C52] dark:text-emerald-400" />
              My Consultation Requests ({verifiedData.appointments.length})
            </h2>
          </div>

          {verifiedData.appointments.length === 0 ? (
            <div className="p-6 text-center text-zinc-400 text-xs border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
              No meetings scheduled. Click &ldquo;Request Meeting&rdquo; above to arrange a consultation with the teacher.
            </div>
          ) : (
            <div className="space-y-3">
              {verifiedData.appointments.map((app) => (
                <div
                  key={app.id}
                  className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {app.initiatedBy === "TEACHER" ? "Teacher Summon" : "Parent Request"}
                      </span>
                      <span className="text-zinc-500 font-mono">
                        • {app.confirmedDate || app.requestedDate}
                      </span>
                    </div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      Reason: {app.reason}
                    </div>
                    {app.confirmedTime && (
                      <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                        Time: {app.confirmedTime}
                      </div>
                    )}
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold self-start sm:self-auto ${
                      app.status === "APPROVED"
                        ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300"
                        : "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
        title="Request Meeting with Teacher"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAppointmentRequest} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Preferred Date
            </label>
            <input
              type="date"
              required
              value={appDate}
              onChange={(e) => setAppDate(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C52]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Topic / Reason
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Discuss term exam marks and homework progress."
              value={appReason}
              onChange={(e) => setAppReason(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C52]"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsAppointmentModalOpen(false)}
              className="min-h-[44px] px-4 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingApp}
              className="min-h-[44px] px-5 bg-[#0D5C52] hover:bg-[#09433c] text-white text-xs font-medium rounded-lg disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmittingApp && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Submit Request</span>
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={isTuteModalOpen}
        onClose={() => setIsTuteModalOpen(false)}
        title="Request Missed Lesson Tute"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleTuteRequest} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Select Tutorial Worksheet
            </label>
            <select
              value={selectedTuteId}
              onChange={(e) => setSelectedTuteId(e.target.value)}
              required
              className="w-full min-h-[44px] px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C52]"
            >
              {verifiedData.tutes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.month})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Reason for Absence
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Absent on Sunday due to fever; requesting worksheet for self-study."
              value={tuteReason}
              onChange={(e) => setTuteReason(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0D5C52]"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsTuteModalOpen(false)}
              className="min-h-[44px] px-4 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingTute}
              className="min-h-[44px] px-5 bg-[#0D5C52] hover:bg-[#09433c] text-white text-xs font-medium rounded-lg disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmittingTute && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Request Tute</span>
            </button>
          </div>
        </form>
      </Modal>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
