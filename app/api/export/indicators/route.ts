import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { canAccess } from '@/lib/roles';

/**
 * Export CSV degli indicatori visibili al ruolo corrente.
 * Tier richiesto: registered (RLS filtra poi le righe ai soli report accessibili).
 * In futuro: tier premium per dataset completi — basta cambiare canAccess('premium').
 */
export async function GET() {
  if (process.env.DEMO_EXPORT === '1') {
    return NextResponse.json({ error: 'export disponibile solo nella versione completa (con account)' }, { status: 503 });
  }
  if (!(await canAccess('registered'))) {
    return NextResponse.json({ error: 'accesso richiesto: registrazione gratuita' }, { status: 401 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('indicators')
    .select('indicator_key, label, date, value, unit, country, category, verified')
    .order('date', { ascending: true })
    .limit(50_000);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const header = 'indicator_key,label,date,value,unit,country,category,verified\n';
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv =
    header +
    (data ?? [])
      .map((r: any) =>
        [r.indicator_key, r.label, r.date, r.value, r.unit, r.country, r.category, r.verified]
          .map(esc)
          .join(','),
      )
      .join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="wine-indicators.csv"',
    },
  });
}
