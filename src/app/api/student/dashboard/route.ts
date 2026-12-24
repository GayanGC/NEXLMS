import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_ROLES = [
  "STUDENT",
  "SUPER_ADMIN",
  "INSTITUTE_ADMIN",
  "SOLO_TEACHER",
  "MANAGER",
];

function computeGrade(percentage: number | null, isAbsent: boolean): string {
  if (isAbsent) return "AB";
  if (percentage === null) return "-";
  if (percentage >= 75) return "A";
  if (percentage >= 65) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 35) return "S";
  return "W";
}

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (!ALLOWED_ROLES.includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Insufficient privileges for Student Portal" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const requestedCode = (searchParams.get("studentCode") || "").trim().toUpperCase();
    const currentMonth = new Date().toISOString().slice(0, 7);

    let student = null;

    if (session.role === "STUDENT") {
      student = await prisma.student.findFirst({
        where: {
          tenantId: session.tenantId,
          OR: [
            ...(requestedCode
              ? [{ studentCode: { equals: requestedCode, mode: "insensitive" as const } }]
              : []),
            { fullName: { equals: session.fullName, mode: "insensitive" } },
            { parentPhone: session.phone },
          ],
        },
        include: {
          class: true,
          tenant: { select: { name: true } },
        },
      });
    } else if (requestedCode) {
      student = await prisma.student.findFirst({
        where: {
          tenantId: session.tenantId,
          studentCode: { equals: requestedCode, mode: "insensitive" },
        },
        include: {
          class: true,
          tenant: { select: { name: true } },
        },
      });
    } else {
      student = await prisma.student.findFirst({
        where: { tenantId: session.tenantId },
        orderBy: { createdAt: "desc" },
        include: {
          class: true,
          tenant: { select: { name: true } },
        },
      });
    }

    const availableStudents =
      session.role === "STUDENT"
        ? []
        : await prisma.student.findMany({
            where: { tenantId: session.tenantId },
            take: 25,
            orderBy: { createdAt: "desc" },
            select: {
              studentCode: true,
              fullName: true,
              class: { select: { title: true } },
            },
          });

    if (!student) {
      return NextResponse.json({
        success: true,
        student: null,
        availableStudents: availableStudents.map((s) => ({
          studentCode: s.studentCode,
          fullName: s.fullName,
          classTitle: s.class.title,
        })),
      });
    }

    const [attendanceRecords, currentFee, tutes, tuteRequests, classExams] = await Promise.all([
      prisma.attendanceRecord.findMany({
        where: { tenantId: session.tenantId, studentId: student.id },
        orderBy: { date: "desc" },
        take: 15,
      }),
      prisma.feePayment.findFirst({
        where: {
          tenantId: session.tenantId,
          studentId: student.id,
          classId: student.classId,
          month: currentMonth,
        },
      }),
      prisma.classTute.findMany({
        where: { tenantId: session.tenantId, classId: student.classId },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      prisma.tuteAccessRequest.findMany({
        where: { tenantId: session.tenantId, studentId: student.id },
      }),
      prisma.classExam.findMany({
        where: { tenantId: session.tenantId, classId: student.classId },
        orderBy: { examDate: "desc" },
        take: 15,
        include: { marks: true },
      }),
    ]);

    const presentCount = attendanceRecords.filter((a) => a.status === "PRESENT").length;
    const totalClasses = attendanceRecords.length;
    const attendanceRate = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0;

    const feeStatus = student.isFreeCard
      ? "FREE_CARD"
      : currentFee?.status === "PAID"
        ? "PAID"
        : "DUE";

    const exams = classExams.map((exam) => {
      const studentMark = exam.marks.find((m) => m.studentId === student.id);
      const marksObtained = studentMark?.marksObtained ?? null;
      const isAbsent = studentMark?.isAbsent ?? false;
      const percentage =
        marksObtained !== null && exam.maxMarks > 0
          ? Math.round((marksObtained / exam.maxMarks) * 100)
          : null;

      const validMarks = exam.marks.filter((m) => !m.isAbsent && m.marksObtained !== null);
      const totalScore = validMarks.reduce((acc, m) => acc + (m.marksObtained || 0), 0);
      const classAverage =
        validMarks.length > 0 ? Math.round((totalScore / validMarks.length) * 10) / 10 : 0;

      const sorted = [...validMarks].sort(
        (a, b) => (b.marksObtained || 0) - (a.marksObtained || 0)
      );
      const rankIdx = sorted.findIndex((m) => m.studentId === student.id);

      return {
        examId: exam.id,
        title: exam.title,
        examDate: exam.examDate,
        maxMarks: exam.maxMarks,
        marksObtained,
        isAbsent,
        remarks: studentMark?.remarks ?? "",
        percentage,
        grade: computeGrade(percentage, isAbsent),
        classAverage,
        rank: rankIdx >= 0 ? rankIdx + 1 : null,
        totalParticipants: validMarks.length,
      };
    });

    const requestByTuteId = new Map(tuteRequests.map((r) => [r.tuteId, r.status]));

    return NextResponse.json({
      success: true,
      currentMonth,
      qrPayload: student.studentCode,
      feeStatus,
      student: {
        id: student.id,
        studentCode: student.studentCode,
        fullName: student.fullName,
        parentName: student.parentName,
        parentPhone: student.parentPhone,
        isFreeCard: student.isFreeCard,
        instituteName: student.tenant.name,
        class: {
          id: student.class.id,
          title: student.class.title,
          subject: student.class.subject,
          grade: student.class.grade,
          monthlyFee: student.class.monthlyFee,
          scheduleText: student.class.scheduleText,
          activeNotice: student.class.activeNotice,
          enableTutes: student.class.enableTutes,
        },
      },
      attendance: {
        presentCount,
        totalClasses,
        rate: attendanceRate,
        recent: attendanceRecords.map((a) => ({
          id: a.id,
          date: a.date,
          status: a.status,
          method: a.method,
        })),
      },
      exams,
      tutes: tutes.map((t) => ({
        id: t.id,
        title: t.title,
        month: t.month,
        fileUrl: t.fileUrl,
        accessStatus: requestByTuteId.get(t.id) ?? "AVAILABLE",
      })),
      availableStudents: availableStudents.map((s) => ({
        studentCode: s.studentCode,
        fullName: s.fullName,
        classTitle: s.class.title,
      })),
    });
  } catch (error) {
    console.error("[Student Dashboard API] GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load student dashboard." },
      { status: 500 }
    );
  }
}
