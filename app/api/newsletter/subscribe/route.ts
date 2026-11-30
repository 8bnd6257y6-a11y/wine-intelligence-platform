import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Iscrizione newsletter SEPARATA dalla registrazione (GDPR).
 * Double opt-in: viene inserted con confirm_token e confirmed=false;
 * la mail di conferma (Resend, Fase 7) porta a /api/newsletter/confirm?token=...
 *
 * Rate limiting base: max 5 richieste/minuto per IP (in-memory, istanza singola —
 * in produzione si sposta su Redis/Upstash o sul rate limit di Vercel).
 */
const buckets = new Map<string, { count: number; reset: number }>();

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || b.reset < now) {
    buckets.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (b.count >= 5) return false;
  b.count += 1;
  return true;
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'troppe richieste, riprova tra un minuto' }, { status: 429 });
  }

  const { email, locale } = await request.json().catch(() => ({}));
  if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: 'email non valida' }, { status: 400 });
  }

  const admin = createAdminClient();
  const token = randomUUID();

  const { error } = await admin.from('newsletter_subscribers').upsert(
    { email: email.toLowerCase(), confirm_token: token, confirmed: false, locale: locale === 'en' ? 'en' : 'it' },
    { onConflict: 'email' },
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // TODO Fase 7: invio email di conferma via Resend con link /api/newsletter/confirm?token=...
  console.log(`[newsletter] confirm token per ${email}: ${token}`);

  return NextResponse.json({ ok: true, message: "controlla la casella email per confermare l'iscrizione" });
}
