import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Callback OAuth/email di Supabase: scambia il `code` con la sessione (cookie).
 * Usato da: verifica email, reset password, login magic link.
 */
export async function GET(request: Request) {
  if (process.env.DEMO_EXPORT === '1') {
    return NextResponse.redirect(new URL('/it/auth/login?demo=1', request.url));
  }
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/it/account';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/it/auth/login?error=callback`);
}
