import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_ROLES = [
  "SUPER_ADMIN",
  "INSTITUTE_ADMIN",
  "MANAGER",
  "ATTENDANCE_CHECKER",
  "SOLO_TEACHER",
  "CLASS_ASSISTANT",
];

const ScanPayloadSchema = z.object({
  studentCode: z
    .string()
    .trim()
    .min(2, "Please scan or enter a valid student code")
    .max(40, "Student code is too long"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
  method: z.enum(["QR_SCAN", "MANUAL_TAP"]).default("QR_SCAN"),
});

function hasAttendancePermission(role: string, permissions?: unknown): boolean {
  if (!ALLOWED_ROLES.includes(role)) return false;
  if (role === "CLASS_ASSISTANT") {
    const perms = Array.isArray(permissions) ? (permissions as string[]) : [];
    return perms.includes("ATTENDANCE");
  }
  return true;
}

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (!hasAttendancePermission(session.role, session.permissions)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Insufficient privileges for Gate Scanner" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);
    const month = date.slice(0, 7);

    const [recentRecords, totalPresentToday] = await Promise.all([
      prisma.attendanceRecord.findMany({
        where: {
          tenantId: session.tenantId,
          date,
          status: "PRESENT",
        },
        orderBy: { createdAt: "desc" },
        take: 15,
        include: {
          student: {
            select: {
              id: true,
              studentCode: true,
              fullName: true,
              parentPhone: true,
              isFreeCard: true,
              feePayments: {
                where: { month },
                take: 1,
              },
            },
          },
          class: {
            select: {
              id: true,
              title: true,
              subject: true,
              grade: true,
            },
          },
        },
      }),
      prisma.attendanceRecord.count({
        where: {
          tenantId: session.tenantId,
          date,
          status: "PRESENT",
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      date,
      totalPresentToday,
      recentScans: recentRecords.map((r) => ({
        id: r.id,
        studentId: r.student.id,
        studentCode: r.student.studentCode,
        fullName: r.student.fullName,
        parentPhone: r.student.parentPhone,
        classTitle: r.class.title,
        method: r.method,
        date: r.date,
        scannedAt: r.createdAt,
        feeStatus: r.student.isFreeCard
          ? "FREE_CARD"
          : r.student.feePayments[0]?.status === "PAID"
            ? "PAID"
            : "DUE",
      })),
    });
  } catch (error) {
    console.error("[Attendance Scan API] GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load gate scan log." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (!hasAttendancePermission(session.role, session.permissions)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Insufficient privileges for Gate Scanner" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = ScanPayloadSchema.safeParse(body);

    if (!validation.success) {
      const issue = validation.error.issues[0];
      return NextResponse.json(
        { success: false, error: issue ? issue.message : "Invalid scan payload" },
        { status: 400 }
      );
    }

    const normalizedCode = validation.data.studentCode.toUpperCase();
    const date = validation.data.date || new Date().toISOString().slice(0, 10);
    const month = date.slice(0, 7);
    const method = validation.data.method;

    const student = await prisma.student.findFirst({
      where: {
        tenantId: session.tenantId,
        studentCode: { equals: normalizedCode, mode: "insensitive" },
      },
      include: {
        class: {
          select: {
            id: true,
            title: true,
            subject: true,
            grade: true,
          },
        },
        feePayments: {
          where: { month },
          take: 1,
        },
      },
    });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          error: `Student code "${normalizedCode}" not found in this institute.`,
        },
        { status: 404 }
      );
    }

    const record = await prisma.attendanceRecord.upsert({
      where: {
        studentId_classId_date: {
          studentId: student.id,
          classId: student.classId,
          date,
        },
      },
      update: {
        status: "PRESENT",
        method,
      },
      create: {
        tenantId: session.tenantId,
        classId: student.classId,
        studentId: student.id,
        date,
        status: "PRESENT",
        method,
      },
    });

    const feeStatus = student.isFreeCard
      ? "FREE_CARD"
      : student.feePayments[0]?.status === "PAID"
        ? "PAID"
        : "DUE";

    return NextResponse.json({
      success: true,
      scan: {
        id: record.id,
        studentId: student.id,
        studentCode: student.studentCode,
        fullName: student.fullName,
        parentPhone: student.parentPhone,
        classTitle: student.class.title,
        method: record.method,
        date: record.date,
        scannedAt: record.createdAt,
        feeStatus,
      },
    });
  } catch (error) {
    console.error("[Attendance Scan API] POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to record gate scan." },
      { status: 500 }
    );
  }
}
