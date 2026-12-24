import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MongoIdSchema } from "@/lib/validations/tutor";

const ALLOWED_ROLES = ["SUPER_ADMIN", "INSTITUTE_ADMIN", "MANAGER", "CASHIER"];

const CashierCollectSchema = z.object({
  studentId: MongoIdSchema,
  classId: MongoIdSchema,
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format"),
  amount: z.number().min(0, "Amount must be 0 or greater").max(1_000_000),
  status: z.enum(["PAID", "UNPAID"]).default("PAID"),
});

export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (!ALLOWED_ROLES.includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Insufficient privileges for Cashier counter" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();
    const month = searchParams.get("month") || new Date().toISOString().slice(0, 7);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const studentWhere = {
      tenantId: session.tenantId,
      ...(query
        ? {
            OR: [
              { studentCode: { contains: query, mode: "insensitive" as const } },
              { fullName: { contains: query, mode: "insensitive" as const } },
              { parentPhone: { contains: query, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [students, todayPayments, monthAgg, recentReceipts] = await Promise.all([
      prisma.student.findMany({
        where: studentWhere,
        take: 25,
        orderBy: { createdAt: "desc" },
        include: {
          class: {
            select: {
              id: true,
              title: true,
              subject: true,
              grade: true,
              monthlyFee: true,
            },
          },
          feePayments: {
            where: { month },
            take: 1,
          },
        },
      }),
      prisma.feePayment.findMany({
        where: {
          tenantId: session.tenantId,
          status: "PAID",
          paidAt: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
        select: { amount: true },
      }),
      prisma.feePayment.aggregate({
        where: {
          tenantId: session.tenantId,
          month,
          status: "PAID",
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),
      prisma.feePayment.findMany({
        where: {
          tenantId: session.tenantId,
          status: "PAID",
          paidAt: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
        orderBy: { paidAt: "desc" },
        take: 10,
        include: {
          student: {
            select: {
              id: true,
              studentCode: true,
              fullName: true,
            },
          },
          class: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
    ]);

    const todayTotal = todayPayments.reduce((sum, p) => sum + p.amount, 0);

    return NextResponse.json({
      success: true,
      month,
      students: students.map((s) => ({
        id: s.id,
        studentCode: s.studentCode,
        fullName: s.fullName,
        parentName: s.parentName,
        parentPhone: s.parentPhone,
        isFreeCard: s.isFreeCard,
        class: s.class,
        feeStatus: s.isFreeCard
          ? "FREE_CARD"
          : s.feePayments[0]?.status === "PAID"
            ? "PAID"
            : "DUE",
        paidAt: s.feePayments[0]?.paidAt ?? null,
        paidAmount: s.feePayments[0]?.amount ?? null,
      })),
      summary: {
        todayTotal,
        todayReceiptCount: todayPayments.length,
        monthTotal: monthAgg._sum.amount ?? 0,
        monthPaidCount: monthAgg._count._all,
      },
      recentReceipts: recentReceipts.map((r) => ({
        id: r.id,
        month: r.month,
        amount: r.amount,
        paidAt: r.paidAt,
        studentCode: r.student.studentCode,
        studentName: r.student.fullName,
        classTitle: r.class.title,
      })),
    });
  } catch (error) {
    console.error("[Cashier Fees API] GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load cashier fee data." },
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

    if (!ALLOWED_ROLES.includes(session.role)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Insufficient privileges for Cashier counter" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = CashierCollectSchema.safeParse(body);

    if (!validation.success) {
      const issue = validation.error.issues[0];
      return NextResponse.json(
        { success: false, error: issue ? issue.message : "Invalid fee collection payload" },
        { status: 400 }
      );
    }

    const { studentId, classId, month, amount, status } = validation.data;

    const student = await prisma.student.findFirst({
      where: {
        id: studentId,
        classId,
        tenantId: session.tenantId,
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
      },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Student not found in this institute." },
        { status: 404 }
      );
    }

    const paidAt = status === "PAID" ? new Date() : null;

    const fee = await prisma.feePayment.upsert({
      where: {
        studentId_classId_month: {
          studentId,
          classId,
          month,
        },
      },
      update: {
        status,
        amount,
        paidAt,
      },
      create: {
        tenantId: session.tenantId,
        classId,
        studentId,
        month,
        amount,
        status,
        paidAt,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        status === "PAID"
          ? `Collected LKR ${amount.toLocaleString("en-LK")} from ${student.fullName} (${student.studentCode}).`
          : `Fee status reverted to UNPAID for ${student.fullName}.`,
      fee,
      receipt:
        status === "PAID"
          ? {
              id: fee.id,
              receiptNo: `RCP-${fee.id.slice(-6).toUpperCase()}`,
              studentCode: student.studentCode,
              studentName: student.fullName,
              classTitle: student.class.title,
              month,
              amount,
              paidAt: fee.paidAt,
              collectedBy: session.fullName,
            }
          : null,
    });
  } catch (error) {
    console.error("[Cashier Fees API] POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to record fee payment." },
      { status: 500 }
    );
  }
}
