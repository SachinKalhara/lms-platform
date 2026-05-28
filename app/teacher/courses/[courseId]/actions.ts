// app/teacher/courses/[courseId]/actions.ts
"use server";

import { prisma } from "../../../../utils/prisma";
import { revalidatePath } from "next/cache";

export async function getCourseDetails(courseId: string) {
  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        lessons: {
          orderBy: { orderIndex: 'asc' } 
        }
      }
    });
    return { success: true, course };
  } catch (error) {
    console.error("Fetch Course Error:", error);
    return { success: false, course: null };
  }
}

export async function addLesson(formData: FormData, courseId: string) {
  const title = formData.get("title") as string;
  const videoUrl = formData.get("videoUrl") as string;
  const content = formData.get("content") as string;

  try {
    const existingLessonsCount = await prisma.lesson.count({
      where: { courseId: courseId }
    });

    await prisma.lesson.create({
      data: {
        title,
        videoUrl,
        content,
        courseId,
        orderIndex: existingLessonsCount + 1, 
      }
    });

    revalidatePath(`/teacher/courses/${courseId}`);
    return { success: true, message: "අලුත් පාඩම සාර්ථකව එකතු කරන ලදී!" };
  } catch (error) {
    console.error("Lesson Creation Error:", error);
    return { success: false, message: "පාඩම එකතු කිරීමේදී දෝෂයක් මතු විය." };
  }
}