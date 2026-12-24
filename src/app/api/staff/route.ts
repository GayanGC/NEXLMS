import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const STAFF_ROLES = [
  "INSTITUTE_ADMIN",
  "MANAGER",
  "CASHIER",
  "ATTENDANCE_CHECKER",
  "CLASS_ASSISTANT",
  "SOLO_TEACHER",
] as const;

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const allowedRoles = ["SUPER_ADMIN", "INSTITUTE_ADMIN", "MANAGER"];
    if (!allowedRoles.includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Insufficient privileges to view staff directory" },
        { status: 403 }
      );
    }

    const now = new Date();
    const todayDate = now.toISOString().slice(0, 10); // YYYY-MM-DD
    const currentMonth = now.toISOString().slice(0, 7); // YYYY-MM

    const [staffUsers, totalStudents, totalClasses, todayScans, feeAgg] = await Promise.all([
      prisma.user.findMany({
        where: {
          tenantId: session.tenantId,
          role: { in: [...STAFF_ROLES] },
          status: { in: ["ACTIVE", "ARCHIVED"] },
        },
        select: {
          id: true,
          fullName: true,
          phone: true,
          email: true,
          role: true,
          status: true,
          archiveReason: true,
          archivedAt: true,
          canRestoreUntil: true,
          createdAt: true,
        },
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      }),
      prisma.student.count({ where: { tenantId: session.tenantId } }),
      prisma.tuitionClass.count({ where: { tenantId: session.tenantId } }),
      prisma.attendanceRecord.count({
        where: { tenantId: session.tenantId, date: todayDate, status: "PRESENT" },
      }),
      prisma.feePayment.aggregate({
        where: { tenantId: session.tenantId, month: currentMonth, status: "PAID" },
        _sum: { amount: true },
      }),
    ]);

    const staff = staffUsers.map((user) => {
      const daysRemaining =
        user.status === "ARCHIVED" && user.canRestoreUntil
          ? Math.max(
              0,
              Math.ceil((new Date(user.canRestoreUntil).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            )
          : undefined;

      return {
        id: user.id,
        fullName: user.fullName,
        role: user.role,
        phone: user.phone,
        email: user.email,
        status: user.status as "ACTIVE" | "ARCHIVED",
        archiveReason: user.archiveReason ?? undefined,
        daysRemaining,
        isCurrentUser: user.id === session.userId,
      };
    });

    return NextResponse.json({
      success: true,
      staff,
      stats: {
        totalStudents,
        totalClasses,
        todayScans,
        monthlyRevenue: feeAgg._sum.amount ?? 0,
      },
    });
  } catch (error) {
    console.error("[Staff API] List error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load institute staff directory." },
      { status: 500 }
    );
  }
}
