// app/admin/users/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../../../utils/prisma"; // අපි අලුතින් හැදූ ගොනුවෙන් ලබා ගැනීම

export async function addUserToWhitelist(formData: FormData) {
  const email = formData.get("email") as string;
  const role = formData.get("role") as "STUDENT" | "TEACHER";

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { success: false, message: "මෙම ඊමේල් ලිපිනය දැනටමත් පද්ධතියේ පවතී." };
    }

    await prisma.user.create({
      data: {
        email,
        role,
      },
    });

    revalidatePath("/admin/users");
    return { success: true, message: `සාර්ථකයි! ${email} පද්ධතියට එකතු කරන ලදී.` };
    
  } catch (error) {
    console.error("Database Error:", error);
    return { success: false, message: "දත්ත සමුදායට ඇතුළත් කිරීමේදී දෝෂයක් මතු විය." };
  }
}