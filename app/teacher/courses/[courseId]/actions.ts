// app/teacher/courses/[courseId]/actions.ts
"use server";

import { prisma } from "../../../../utils/prisma";
import { revalidatePath } from "next/cache";
// import { cookies } from "next/headers";
// import { createServerClient } from "@supabase/ssr";

export async function addLesson(formData: FormData, courseId: string) {
  const title = formData.get("title") as string;
  const videoUrl = formData.get("videoUrl") as string;
  const content = formData.get("content") as string;

  try {
    /* අතිශය වැදගත් (Security Check): 
      මෙහිදී Supabase හරහා ලොග් වී සිටින ගුරුවරයාගේ ID එක ලබාගෙන, 
      ඔහුට මෙම Course එක අයිතිදැයි (instructorId === userId) පරීක්ෂා කළ යුතුමයි!
      (ඔබගේ Supabase Setup එකට අනුව පහත පේළි අදහස් ඉවත් කර යොදාගන්න)
    */
    
    // const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { get(name: string) { return cookies().get(name)?.value; } } });
    // const { data: { user } } = await supabase.auth.getUser();
    // if (!user) return { success: false, message: "ඔබ ලොග් වී නොමැත." };

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return { success: false, message: "පාඨමාලාව සොයාගත නොහැක." };
    
    // if (course.instructorId !== user.id) return { success: false, message: "මෙම පාඨමාලාව වෙනස් කිරීමට ඔබට අවසර නොමැත!" };

    // ඉන්පසු පමණක් පාඩම එකතු කිරීම
    const existingLessonsCount = await prisma.lesson.count({
      where: { courseId: courseId }
    });

    await prisma.lesson.create({
      data: {
        title, videoUrl, content, courseId,
        orderIndex: existingLessonsCount + 1, 
      }
    });

    // Server Component එකක් බැවින් මෙතැන් සිට ස්වයංක්‍රීයවම UI එක Refresh වේ! (මැනුවල් fetch අවශ්‍ය නැත)
    revalidatePath(`/teacher/courses/${courseId}`);
    return { success: true, message: "අලුත් පාඩම සාර්ථකව එකතු කරන ලදී!" };
    
  } catch (error) {
    console.error("Lesson Creation Error:", error);
    return { success: false, message: "පාඩම එකතු කිරීමේදී දෝෂයක් මතු විය." };
  }
}