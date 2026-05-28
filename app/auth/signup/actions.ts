// app/auth/signup/actions.ts
"use server";

import { prisma } from "../../../utils/prisma";

export async function verifyWhitelist(email: string) {
  try {
    // ඊමේල් එක අපේ Database එකේ User වගුවේ තියෙනවද කියලා හොයනවා
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // user කෙනෙක් හිටියොත් true ලෙසද, නැත්නම් false ලෙසද යවනවා
    return { isAllowed: !!user }; 
  } catch (error) {
    console.error("Database Check Error:", error);
    return { isAllowed: false };
  }
}