import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANTE: non eseguire codice tra createServerClient e getUser():
  // getUser() valida il token JWT e refresha la sessione.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Pagine riservate: il controllo reale è in RLS, qui blocchiamo presto la UI.
  const path = request.nextUrl.pathname;
  const isProtected = path.includes('/admin') || path.includes('/account');
  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/it/auth/login';
    url.searchParams.set('redirectTo', path);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
