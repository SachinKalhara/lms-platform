import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { prisma } from '../../../utils/prisma';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code'); 

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll(); },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                cookieStore.set(name, value, options);
              });
            } catch (error) {}
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error && data?.session?.user?.email) {
      const email = data.session.user.email;
      
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (!existingUser) {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/auth/login?error=Not_Whitelisted`);
      }

      if (existingUser.role === 'ADMIN') return NextResponse.redirect(`${origin}/admin/users`);
      if (existingUser.role === 'TEACHER') return NextResponse.redirect(`${origin}/teacher/dashboard`);
      if (existingUser.role === 'STUDENT') return NextResponse.redirect(`${origin}/student/dashboard`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/login?error=Auth_Failed`);
}