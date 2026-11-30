import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Analytics privacy-friendly: registra solo pagina, lingua e country aggregato
 * (header x-vercel-ip-country di Vercel). Nessun IP, nessun fingerprint.
 * Rate limit: 120 req/min per IP (in-memory).
 */
const buckets = new Map<string, { count: number; reset: number }>();

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || b.reset < now) {
    buckets.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (b.count >= 120) return false;
  b.count += 1;
  return true;
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(ip)) return NextResponse.json({ ok: true }, { status: 429 });

  const { page, locale } = await request.json().catch(() => ({}));
  if (typeof page !== 'string' || page.length > 200) {
    return NextResponse.json({ error: 'pagina non valida' }, { status: 400 });
  }

  try {
    const admin = createAdminClient();
    await admin.from('analytics_events').insert({
      page,
      locale: locale === 'en' ? 'en' : 'it',
      country: (request.headers.get('x-vercel-ip-country') ?? '').slice(0, 2) || null,
      referrer: request.headers.get('referer')?.slice(0, 200) ?? null,
    });
  } catch {
    // analytics best-effort: mai bloccare la navigazione
  }
  return NextResponse.json({ ok: true });
}
