import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load DATABASE_URL from ../.env if not already in process.env
if (!process.env.DATABASE_URL) {
  const envPath = resolve(__dirname, '../.env');
  const envContent = readFileSync(envPath, 'utf-8');
  const match = envContent.match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
  if (match) {
    process.env.DATABASE_URL = match[1];
  }
}

const prisma = new PrismaClient();

async function main() {
  console.log('Starting idempotent NexLMS seed...');

  // 1. Tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'nexlms-demo-academy' },
    update: {
      name: 'NexLMS Demo Academy',
      isActive: true,
    },
    create: {
      name: 'NexLMS Demo Academy',
      slug: 'nexlms-demo-academy',
      tenantType: 'SOLO_TEACHER',
      studentScale: 'SOLO',
      isActive: true,
    },
  });

  // 2. Teacher User (teacher@nexlms.com / password123)
  const passwordHash = await bcrypt.hash('password123', 10);
  const teacher = await prisma.user.upsert({
    where: {
      tenantId_phone: {
        tenantId: tenant.id,
        phone: '0771234567',
      },
    },
    update: {
      email: 'teacher@nexlms.com',
      fullName: 'Mr. Kasun Perera',
      passwordHash,
      status: 'ACTIVE',
    },
    create: {
      tenantId: tenant.id,
      role: 'SOLO_TEACHER',
      fullName: 'Mr. Kasun Perera',
      email: 'teacher@nexlms.com',
      phone: '0771234567',
      passwordHash,
      status: 'ACTIVE',
    },
  });

  // 3. Tuition Class (find-or-create by tenantId + title)
  let mathsClass = await prisma.tuitionClass.findFirst({
    where: {
      tenantId: tenant.id,
      title: '2026 A/L Combined Maths Theory',
    },
  });
  if (!mathsClass) {
    mathsClass = await prisma.tuitionClass.create({
      data: {
        tenantId: tenant.id,
        title: '2026 A/L Combined Maths Theory',
        subject: 'Combined Mathematics',
        grade: '2026 A/L',
        monthlyFee: 3500,
        scheduleText: 'Sundays 08:30 AM - 12:30 PM (Hall A)',
        enableTutes: true,
        activeNotice: 'Mid-term evaluation papers will be discussed this Sunday. Bring your graphing calculator.',
      },
    });
  }

  // 4. Demo Students (STU-1042 with parent phone ending in 6543, plus STU-1043 for ranking)
  const stu1042 = await prisma.student.upsert({
    where: {
      tenantId_studentCode: {
        tenantId: tenant.id,
        studentCode: 'STU-1042',
      },
    },
    update: {
      classId: mathsClass.id,
      fullName: 'Nethmi Perera',
      parentName: 'Mrs. Kumari Perera',
      parentPhone: '0778896543',
    },
    create: {
      tenantId: tenant.id,
      classId: mathsClass.id,
      studentCode: 'STU-1042',
      fullName: 'Nethmi Perera',
      parentName: 'Mrs. Kumari Perera',
      parentPhone: '0778896543',
      isFreeCard: false,
    },
  });

  const stu1043 = await prisma.student.upsert({
    where: {
      tenantId_studentCode: {
        tenantId: tenant.id,
        studentCode: 'STU-1043',
      },
    },
    update: {
      classId: mathsClass.id,
      fullName: 'Kavindu Silva',
      parentName: 'Mr. Rohan Silva',
      parentPhone: '0712345678',
    },
    create: {
      tenantId: tenant.id,
      classId: mathsClass.id,
      studentCode: 'STU-1043',
      fullName: 'Kavindu Silva',
      parentName: 'Mr. Rohan Silva',
      parentPhone: '0712345678',
      isFreeCard: false,
    },
  });

  // 5. Attendance Records
  const attendanceDates = [
    { date: '2026-12-06', status1042: 'PRESENT', status1043: 'PRESENT' },
    { date: '2026-12-13', status1042: 'PRESENT', status1043: 'ABSENT' },
    { date: '2026-12-18', status1042: 'PRESENT', status1043: 'PRESENT' },
  ];
  for (const row of attendanceDates) {
    await prisma.attendanceRecord.upsert({
      where: {
        studentId_classId_date: {
          studentId: stu1042.id,
          classId: mathsClass.id,
          date: row.date,
        },
      },
      update: { status: row.status1042 },
      create: {
        tenantId: tenant.id,
        classId: mathsClass.id,
        studentId: stu1042.id,
        date: row.date,
        status: row.status1042,
        method: 'QR_SCAN',
      },
    });
    await prisma.attendanceRecord.upsert({
      where: {
        studentId_classId_date: {
          studentId: stu1043.id,
          classId: mathsClass.id,
          date: row.date,
        },
      },
      update: { status: row.status1043 },
      create: {
        tenantId: tenant.id,
        classId: mathsClass.id,
        studentId: stu1043.id,
        date: row.date,
        status: row.status1043,
        method: 'MANUAL_TAP',
      },
    });
  }

  // 6. Fee Payments
  for (const month of ['2026-11', '2026-12']) {
    await prisma.feePayment.upsert({
      where: {
        studentId_classId_month: {
          studentId: stu1042.id,
          classId: mathsClass.id,
          month,
        },
      },
      update: { status: 'PAID', amount: 3500 },
      create: {
        tenantId: tenant.id,
        classId: mathsClass.id,
        studentId: stu1042.id,
        month,
        amount: 3500,
        status: 'PAID',
        paidAt: new Date(),
      },
    });
  }

  // 7. Class Tutes (idempotent by tenantId + classId + title)
  const sampleTutes = [
    {
      title: 'Unit 04: Calculus & Integration Tute',
      month: 'December 2026',
      fileUrl: 'https://nexlms-iota.vercel.app/sample-tutes/calculus-unit-04.pdf',
    },
    {
      title: 'Unit 05: Vectors & Mechanics Worksheet',
      month: 'December 2026',
      fileUrl: 'https://nexlms-iota.vercel.app/sample-tutes/vectors-unit-05.pdf',
    },
  ];
  for (const t of sampleTutes) {
    const existing = await prisma.classTute.findFirst({
      where: { tenantId: tenant.id, classId: mathsClass.id, title: t.title },
    });
    if (!existing) {
      await prisma.classTute.create({
        data: {
          tenantId: tenant.id,
          classId: mathsClass.id,
          title: t.title,
          month: t.month,
          fileUrl: t.fileUrl,
        },
      });
    }
  }

  // 8. Class Exams & Exam Marks
  const sampleExams = [
    {
      title: '1st Term Evaluation Paper',
      examDate: '2026-12-06',
      maxMarks: 100,
      marks1042: 88,
      remark1042: 'Strong analytical steps in differentiation.',
      marks1043: 76,
      remark1043: 'Good effort; review integration by parts.',
    },
    {
      title: 'Unit 04 Spot Test',
      examDate: '2026-12-13',
      maxMarks: 100,
      marks1042: 92,
      remark1042: 'Top score in class!',
      marks1043: 81,
      remark1043: 'Well done.',
    },
  ];
  for (const ex of sampleExams) {
    let exam = await prisma.classExam.findFirst({
      where: { tenantId: tenant.id, classId: mathsClass.id, title: ex.title },
    });
    if (!exam) {
      exam = await prisma.classExam.create({
        data: {
          tenantId: tenant.id,
          classId: mathsClass.id,
          title: ex.title,
          examDate: ex.examDate,
          maxMarks: ex.maxMarks,
        },
      });
    }
    await prisma.examMark.upsert({
      where: { examId_studentId: { examId: exam.id, studentId: stu1042.id } },
      update: { marksObtained: ex.marks1042, isAbsent: false, remarks: ex.remark1042 },
      create: {
        tenantId: tenant.id,
        examId: exam.id,
        classId: mathsClass.id,
        studentId: stu1042.id,
        marksObtained: ex.marks1042,
        isAbsent: false,
        remarks: ex.remark1042,
      },
    });
    await prisma.examMark.upsert({
      where: { examId_studentId: { examId: exam.id, studentId: stu1043.id } },
      update: { marksObtained: ex.marks1043, isAbsent: false, remarks: ex.remark1043 },
      create: {
        tenantId: tenant.id,
        examId: exam.id,
        classId: mathsClass.id,
        studentId: stu1043.id,
        marksObtained: ex.marks1043,
        isAbsent: false,
        remarks: ex.remark1043,
      },
    });
  }

  console.log('Seed completed successfully:', {
    tenant: tenant.slug,
    teacherEmail: teacher.email,
    studentCodes: [stu1042.studentCode, stu1043.studentCode],
  });
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
