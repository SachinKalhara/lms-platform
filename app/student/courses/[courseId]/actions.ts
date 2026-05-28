// app/student/courses/[courseId]/actions.ts
"use server";

import { prisma } from "../../../../utils/prisma";
import { revalidatePath } from "next/cache";

// 1. පාඨමාලාවේ විස්තර සහ ශිෂ්‍යයා අවසන් කළ පාඩම් මොනවාදැයි ගෙන්වා ගැනීම
export async function getStudentCourseDetails(courseId: string, email: string) {
  try {
    const student = await prisma.user.findUnique({ where: { email } });
    if (!student) return { success: false, message: "ශිෂ්‍ය ගිණුම සොයාගත නොහැක." };

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: student.id, courseId: courseId } }
    });

    if (!enrollment) return { success: false, message: "ඔබ මෙම පාඨමාලාවට ලියාපදිංචි වී නොමැත." };

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { lessons: { orderBy: { orderIndex: 'asc' } } }
    });

    // ශිෂ්‍යයා දැනටමත් අවසන් කර ඇති පාඩම් වල ID ටික පමණක් වෙන් කර ගැනීම
    const completedLessonsData = await prisma.lessonProgress.findMany({
      where: { userId: student.id, lesson: { courseId: courseId } },
      select: { lessonId: true }
    });
    const completedLessonIds = completedLessonsData.map(progress => progress.lessonId);

    return { 
      success: true, 
      course, 
      progressPercentage: enrollment.progress,
      completedLessonIds 
    };
  } catch (error) {
    console.error("Fetch Course Details Error:", error);
    return { success: false, message: "දත්ත ලබා ගැනීමේදී දෝෂයක් මතු විය." };
  }
}

// 2. පාඩමක් අවසන් කළා යැයි දත්ත සමුදායේ සටහන් කිරීම සහ ප්‍රතිශතය ගණනය කිරීම
export async function markLessonAsComplete(lessonId: string, courseId: string, email: string) {
  try {
    const student = await prisma.user.findUnique({ where: { email } });
    if (!student) return { success: false, message: "ශිෂ්‍ය ගිණුම සොයාගත නොහැක." };

    // පාඩම අවසන් කළ බවට සටහන් කිරීම (දැනටමත් තිබේ නම් යාවත්කාලීන කිරීම)
    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: student.id, lessonId: lessonId } },
      update: { isCompleted: true },
      create: { userId: student.id, lessonId: lessonId, isCompleted: true }
    });

    // ප්‍රතිශතය (Percentage) අලුතින් ගණනය කිරීම
    const totalLessons = await prisma.lesson.count({ where: { courseId: courseId } });
    const completedLessonsCount = await prisma.lessonProgress.count({
      where: { userId: student.id, lesson: { courseId: courseId }, isCompleted: true }
    });

    const progressPercentage = totalLessons > 0 ? (completedLessonsCount / totalLessons) * 100 : 0;

    // ගණනය කළ අලුත් ප්‍රතිශතය Enrollment වගුවට යැවීම
    await prisma.enrollment.update({
      where: { userId_courseId: { userId: student.id, courseId: courseId } },
      data: { progress: progressPercentage }
    });

    // වෙනස්කම් UI එකට පෙන්වීම සඳහා Path එක Revalidate කිරීම
    revalidatePath(`/student/courses/${courseId}`);
    revalidatePath(`/student/dashboard`); 

    return { success: true, message: "නියමයි! පාඩම සාර්ථකව අවසන් කළා." };
  } catch (error) {
    console.error("Mark Complete Error:", error);
    return { success: false, message: "දෝෂයක් මතු විය." };
  }
}