// app/admin/users/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../../../utils/prisma";
import { supabaseAdmin } from "../../../utils/supabase/admin";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// 1. තනි පරිශීලකයෙක් එකතු කිරීම (Database එකට පමණක් දමයි - Invite නොයවයි)
export async function addUserToWhitelist(formData: FormData) {
  const email = formData.get("email") as string;
  const role = formData.get("role") as "STUDENT" | "TEACHER";

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return { success: false, message: "මෙම ඊමේල් ලිපිනය දැනටමත් පද්ධතියේ පවතී." };

    await prisma.user.create({ data: { email, role } });
    
    revalidatePath("/admin/users");
    return { success: true, message: `සාර්ථකයි! ${email} පද්ධතියට ඇතුළත් කරන ලදී.` };
  } catch (error) {
    return { success: false, message: "පද්ධතියේ දෝෂයක් මතු විය." };
  }
}

// 2. සමූහ වශයෙන් පරිශීලකයින් එකතු කිරීම (Database එකට පමණක් දමයි)
export async function addMultipleUsersToWhitelist(emails: string[], role: "STUDENT" | "TEACHER") {
  const results = { total: emails.length, successful: 0, failed: 0, errors: [] as any[] };

  for (const email of emails) {
    try {
      const cleanEmail = email.trim();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        results.failed++;
        results.errors.push({ email: cleanEmail, reason: "අවලංගු ඊමේල් ලිපිනයකි" });
        continue;
      }

      const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
      if (existingUser) {
        results.failed++;
        results.errors.push({ email: cleanEmail, reason: "දැනටමත් පද්ධතියේ ඇත" });
        continue;
      }

      await prisma.user.create({ data: { email: cleanEmail, role } });
      results.successful++;
    } catch (error) {
      results.failed++;
      results.errors.push({ email, reason: "දෝෂයකි" });
    }
  }

  revalidatePath("/admin/users");
  return results;
}

// 3. [අලුත්] තෝරාගත් අයට පමණක් Invite ඊමේල් යැවීම (Supabase Rate Limits වලින් ආරක්ෂා වී)
export async function sendBulkInvitesAction(emails: string[]) {
  let successful = 0;
  let failed = 0;

  for (const email of emails) {
    try {
      const { error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
        redirectTo: "http://localhost:3000/auth/update-password",
      });

      if (error) failed++;
      else successful++;
      
    } catch (err) {
      failed++;
    }
    await delay(500); // ඊමේල් අතර මිලි තත්පර 500ක විරාමයක්
  }
  return { success: true, successful, failed };
}

// 4. [අලුත්] තෝරාගත් සිසුන්ව පමණක් සමූහ වශයෙන් මකා දැමීම
export async function deleteBulkStudentsAction(emails: string[]) {
  try {
    // ආරක්ෂාව සඳහා, මකා දැමීමට යන අය STUDENT ලා පමණක් දැයි පරීක්ෂා කිරීම
    const usersToDelete = await prisma.user.findMany({
      where: { email: { in: emails }, role: 'STUDENT' },
      select: { email: true }
    });

    const validEmails = usersToDelete.map(u => u.email);
    if (validEmails.length === 0) return { success: false, message: "මකා දැමීමට වලංගු සිසුන් නොමැත." };

    // Prisma එකෙන් මකා දැමීම
    await prisma.user.deleteMany({
      where: { email: { in: validEmails }, role: 'STUDENT' }
    });

    // Supabase Auth එකෙන් මකා දැමීම (Invite යවා ඇත්නම් පමණක් ඔවුන් එහි සිටී)
    const { data: authUsers } = await supabaseAdmin.auth.admin.listUsers();
    for (const email of validEmails) {
      const authUser = authUsers.users.find(u => u.email === email);
      if (authUser) {
        await supabaseAdmin.auth.admin.deleteUser(authUser.id);
      }
    }

    revalidatePath("/admin/users");
    return { success: true, message: `සිසුන් ${validEmails.length} දෙනෙකු සාර්ථකව මකා දමන ලදී.` };
  } catch (error) {
    console.error(error);
    return { success: false, message: "සේවාදායකයේ දෝෂයක් මතු විය." };
  }
}

// ... (පෙර තිබූ ගුරුවරුන් මකන getTeacherDeleteInfo සහ deleteUserAction කේතයන් එලෙසම මෙහි පහළින් තිබීමට හරින්න) ...

export async function getTeacherDeleteInfo(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { _count: { select: { coursesCreated: true } } }
    });
    if (!user) return { success: false, message: "පරිශීලකයා සොයාගත නොහැක." };
    if (user.role !== 'TEACHER' || user._count.coursesCreated === 0) {
      return { success: true, needsAction: false };
    }
    const otherTeachers = await prisma.user.findMany({
      where: { role: 'TEACHER', email: { not: email } },
      select: { id: true, email: true, firstName: true, lastName: true }
    });
    return { success: true, needsAction: true, courseCount: user._count.coursesCreated, otherTeachers };
  } catch (error) {
    return { success: false, message: "දෝෂයක් මතු විය." };
  }
}

export async function deleteUserAction(email: string, courseAction?: 'delete_all' | 'reassign', newTeacherId?: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("පරිශීලකයා පද්ධතියේ නොමැත.");
    if (user.role === 'TEACHER' && courseAction) {
      if (courseAction === 'reassign' && newTeacherId) {
        await prisma.course.updateMany({ where: { instructorId: user.id }, data: { instructorId: newTeacherId } });
      } else if (courseAction === 'delete_all') {
        await prisma.course.deleteMany({ where: { instructorId: user.id } });
      }
    }
    await prisma.user.delete({ where: { email } });
    const { data: authUsers } = await supabaseAdmin.auth.admin.listUsers();
    const userToDelete = authUsers.users.find(u => u.email === email);
    if (userToDelete) await supabaseAdmin.auth.admin.deleteUser(userToDelete.id);
    revalidatePath("/admin/users");
    return { success: true, message: "සාර්ථකව මකා දමන ලදී!" };
  } catch (error: any) {
    if (error?.message?.includes('Foreign key constraint') || error?.code === 'P2003') {
       return { success: false, message: "මෙම පරිශීලකයාව මකා දැමිය නොහැක! පාඨමාලා සම්බන්ධ වී ඇත." };
    }
    return { success: false, message: error.message || "දෝෂයකි." };
  }
}