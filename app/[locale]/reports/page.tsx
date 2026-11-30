import Link from 'next/link';
import { getReportsPage } from '@/lib/queries';
import AdSlot from '@/components/AdSlot';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Wine Reports — archivio',
    description: 'Archivio dei report e delle analisi sul mercato del vino: ricerca, filtri per categoria, ordine cronologico.',
    locale: locale as Locale,
    path: '/reports',
  });
}

export default async function ReportsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { locale } = await params;
  const { q, category } = await searchParams;
  const reports = await getReportsPage({ q, category });

  return (
    <main className="section">
      <div className="wrap">
        <h1>Wine Reports</h1>
        <p style={{ color: 'var(--muted)' }}>
          Archivio dei report pubblicati. Gli URL <code>YYYY-MM-DD</code> sono compatibili con il sito legacy (redirect 301).
        </p>

        <form method="get" style={{ display: 'flex', gap: 8, margin: '16px 0 24px' }}>
          <input
            type="search"
            name="q"
            defaultValue={q ?? ''}
            placeholder="Cerca nei titoli…"
            style={{ flex: 1, padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}
          />
          <button className="badge" style={{ border: 0, padding: '10px 16px', cursor: 'pointer' }}>Cerca</button>
        </form>

        <div style={{ marginBottom: 24 }}>
          <AdSlot position="reports_sidebar" />
        </div>

        {reports.length === 0 ? (
          <div className="placeholder"><p>Nessun report pubblicato{ q ? ` per "${q}"` : ''}.</p></div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {reports.map((r) => (
              <Link key={r.slug} href={`/${locale}/reports/${r.slug}`} style={{ textDecoration: 'none' }}>
                <div className="placeholder" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
                  <div>
                    <strong style={{ color: 'var(--ink)' }}>{r.title}</strong>
                    <div style={{ color: 'var(--muted)', fontSize: 14 }}>
                      {r.date}{r.area ? ` · ${r.area}` : ''}{r.category ? ` · ${r.category}` : ''}
                    </div>
                    {r.summary && <div style={{ fontSize: 14, marginTop: 4 }}>{r.summary.slice(0, 140)}…</div>}
                  </div>
                  {r.access_level !== 'public' && <span className="badge">{r.access_level}</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
