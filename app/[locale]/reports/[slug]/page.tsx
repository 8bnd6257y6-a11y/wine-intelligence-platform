import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getReportBySlug } from '@/lib/queries';
import AdSlot from '@/components/AdSlot';
import { articleJsonLd, buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

// In demo (export statico) enumero tutti gli slug; in produzione il render è on-demand (RLS).
export async function generateStaticParams() {
  if (process.env.DEMO_EXPORT !== '1') return [];
  const { default: demoReports } = await import('@/data/demo/reports.json');
  return (demoReports as unknown as { slug: string }[]).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const report = await getReportBySlug(slug);
  if (!report) return { title: 'Report non trovato' };
  return buildMetadata({
    title: (report.title as string) ?? slug,
    description: (report.summary as string) ?? `Report Wine Intelligence del ${slug}`,
    locale: locale as Locale,
    path: `/reports/${slug}`,
  });
}

function StatsTable({ rows }: { rows: { label: string; value: string; variation?: string; source_label?: string; source_url?: string }[] }) {
  return (
    <div className="tablewrap" style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--paper)', borderRadius: 12 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--line)' }}>
            <th style={{ padding: 10 }}>Indicatore</th>
            <th style={{ padding: 10 }}>Valore</th>
            <th style={{ padding: 10 }}>Variazione / Nota</th>
            <th style={{ padding: 10 }}>Fonte</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--line)' }}>
              <td style={{ padding: 10 }}>{r.label}</td>
              <td style={{ padding: 10 }}><strong>{r.value}</strong></td>
              <td style={{ padding: 10 }}>{r.variation ?? '—'}</td>
              <td style={{ padding: 10 }}>
                {r.source_url ? <a href={r.source_url} target="_blank" rel="noopener">{r.source_label ?? 'fonte'}</a> : (r.source_label ?? '—')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ReportPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const report = await getReportBySlug(slug);
  // RLS ha già filtrato: se il tier non basta, report è null → 404 (no leak)
  if (!report) notFound();

  const blocks = report.blocks as { kind: string; content: any }[];
  const stats = blocks.find((b) => b.kind === 'stats');
  const news = blocks.filter((b) => ['news', 'research', 'innovation', 'knowledge'].includes(b.kind));
  const jsonLd = articleJsonLd({
    headline: report.title as string,
    description: (report.summary as string) ?? '',
    datePublished: report.date as string,
    path: `/reports/${slug}`,
    locale: locale as Locale,
  });

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="section" style={{ background: 'var(--ink)', color: 'var(--sand)' }}>
        <div className="wrap">
          <span className="badge">{report.access_level as string}</span>
          <h1 style={{ color: 'var(--sand)' }}>{report.title as string}</h1>
          <p style={{ color: 'var(--muted)' }}>
            {report.date as string}{report.area ? ` · ${report.area as string}` : ''}
            {' · '}<Link href={`/${locale}/reports`}>Tutti i report</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 32 }}>
          <div style={{ display: 'grid', gap: 32 }}>
            {report.summary && (
              <div>
                <h2>Sintesi esecutiva</h2>
                <p>{report.summary as string}</p>
              </div>
            )}

            {stats && Array.isArray(stats.content?.rows) && (
              <div>
                <h2>Statistiche &amp; dati</h2>
                <StatsTable rows={stats.content.rows} />
              </div>
            )}

            <div><AdSlot position="report_inline" /></div>

            {news.map((b, i) => (
              <div key={i}>
                <h2 style={{ textTransform: 'capitalize' }}>{b.kind}</h2>
                <ul>
                  {(Array.isArray(b.content?.items) ? b.content.items : []).map((item: any, j: number) => (
                    <li key={j} style={{ marginBottom: 12 }}>
                      {item.url ? <a href={item.url} target="_blank" rel="noopener">{item.title ?? item.url}</a> : (item.title ?? String(item))}
                      {item.note && <div style={{ color: 'var(--muted)', fontSize: 14 }}>{item.note}</div>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <aside style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
            <div className="placeholder">
              <h3 style={{ marginTop: 0 }}>Livello di accesso</h3>
              <p><span className="badge">{report.access_level as string}</span></p>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                I contenuti riservati sono protetti lato server (RLS): un accesso diretto senza il ruolo richiesto restituisce 404.
              </p>
            </div>
            <AdSlot position="reports_sidebar" />
          </aside>
        </div>
      </section>
    </main>
  );
}
