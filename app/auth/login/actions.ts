"use server";

import { prisma } from "../../../utils/prisma";

export async function checkUserRole(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email: email },
      select: { role: true } 
    });

    if (!user) {
      return { success: false, message: "මෙම ඊමේල් ලිපිනයට අදාළ ගිණුමක් අපගේ දත්ත සමුදායේ නොමැත." };
    }

    return { success: true, role: user.role };
  } catch (error) {
    console.error("Role Check Error:", error);
    return { success: false, message: "දත්ත සමුදාය සමඟ සම්බන්ධ වීමේදී දෝෂයක් මතු විය." };
  }
}