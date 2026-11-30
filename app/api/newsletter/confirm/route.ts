import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

/** Conferma double opt-in newsletter via token. */
export async function GET(request: Request) {
  if (process.env.DEMO_EXPORT === '1') {
    return NextResponse.redirect(new URL('/it?newsletter=demo', request.url));
  }
  const { searchParams, origin } = new URL(request.url);
  const token = searchParams.get('token');
  if (!token) return NextResponse.redirect(`${origin}/it?newsletter=errore`);

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('newsletter_subscribers')
    .update({ confirmed: true, confirm_token: null })
    .eq('confirm_token', token)
    .select('email')
    .single();

  if (error || !data) return NextResponse.redirect(`${origin}/it?newsletter=errore`);
  return NextResponse.redirect(`${origin}/it?newsletter=ok`);
}
