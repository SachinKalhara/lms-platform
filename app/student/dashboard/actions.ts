// app/student/dashboard/actions.ts
"use server";

import { prisma } from "../../../utils/prisma";
import { revalidatePath } from "next/cache";

// 1. ශිෂ්‍යයාට අදාළ පාඨමාලා (ලියාපදිංචි වූ සහ විය හැකි) ගෙන්වා ගැනීම
export async function getStudentCourses(email: string) {
  try {
    const student = await prisma.user.findUnique({
      where: { email },
      include: {
        enrollments: {
          include: { course: true }
        }
      }
    });

    if (!student) return { success: false, enrolled: [], available: [] };

    // ළමයා දැනටමත් ලියාපදිංචි වී ඇති පාඨමාලා වල ID වෙන් කර ගැනීම
    const enrolledCourseIds = student.enrollments.map(e => e.courseId);
    
    // ලියාපදිංචි වූ පාඨමාලා ලැයිස්තුව
    const enrolledCourses = student.enrollments.map(e => e.course);

    // ළමයා ලියාපදිංචි වී නැති, නමුත් ගුරුවරුන් විසින් Publish කර ඇති පාඨමාලා
    const availableCourses = await prisma.course.findMany({
      where: {
        isPublished: true, // සිසුන්ට පෙන්වන්නේ Publish කළ ඒවා පමණි
        id: { notIn: enrolledCourseIds }
      },
      orderBy: { createdAt: 'desc' }
    });

    return { success: true, enrolled: enrolledCourses, available: availableCourses };
  } catch (error) {
    console.error("Fetch Student Courses Error:", error);
    return { success: false, enrolled: [], available: [] };
  }
}

// 2. අලුත් පාඨමාලාවකට ලියාපදිංචි වීම (Enroll)
export async function enrollInCourse(courseId: string, email: string) {
  try {
    const student = await prisma.user.findUnique({
      where: { email }
    });

    if (!student) return { success: false, message: "ශිෂ්‍ය ගිණුම සොයාගත නොහැක." };

    await prisma.enrollment.create({
      data: {
        userId: student.id,
        courseId: courseId,
      }
    });

    revalidatePath("/student/dashboard");
    return { success: true, message: "පාඨමාලාවට සාර්ථකව ලියාපදිංචි විය!" };
  } catch (error) {
    console.error("Enrollment Error:", error);
    return { success: false, message: "ලියාපදිංචි වීමේදී දෝෂයක් මතු විය." };
  }
}