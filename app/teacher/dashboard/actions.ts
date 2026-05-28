// app/teacher/dashboard/actions.ts
"use server";

import { prisma } from "../../../utils/prisma";
import { revalidatePath } from "next/cache";

export async function createCourse(formData: FormData, email: string) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string) || 0;

  try {
    // 1. ඊමේල් එක හරහා ගුරුවරයාගේ අදාළ ID එක Database එකෙන් සොයාගැනීම
    const teacher = await prisma.user.findUnique({
      where: { email },
    });

    if (!teacher || teacher.role !== "TEACHER") {
      return { success: false, message: "ඔබට පාඨමාලා සෑදීමට අවසර නොමැත." };
    }

    // 2. අලුත් පාඨමාලාව (Course) Database එකට ඇතුළත් කිරීම
    await prisma.course.create({
      data: {
        title,
        description,
        price,
        instructorId: teacher.id, // ගුරුවරයාගේ ID එක මෙතැනට ලබා දේ
      },
    });

    revalidatePath("/teacher/dashboard");
    return { success: true, message: "පාඨමාලාව සාර්ථකව නිර්මාණය කරන ලදී!" };

  } catch (error) {
    console.error("Course Creation Error:", error);
    return { success: false, message: "පාඨමාලාව සෑදීමේදී දෝෂයක් මතු විය." };
  }
}

// app/teacher/dashboard/actions.ts ගොනුවේ පහළට මෙය එකතු කරන්න

export async function getTeacherCourses(email: string) {
  try {
    // ගුරුවරයාගේ ID එක ලබා ගැනීම
    const teacher = await prisma.user.findUnique({
      where: { email },
      select: { id: true }
    });

    if (!teacher) return { success: false, courses: [] };

    // අදාළ ගුරුවරයාගේ පාඨමාලා අලුත්ම එක උඩින් සිටින සේ ලබා ගැනීම
    const courses = await prisma.course.findMany({
      where: { instructorId: teacher.id },
      orderBy: { createdAt: 'desc' }
    });

    return { success: true, courses };
  } catch (error) {
    console.error("Fetch Courses Error:", error);
    return { success: false, courses: [] };
  }
}