import { getSources } from '@/lib/queries';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Fonti — directory',
    description: 'Directory delle fonti open data, istituzionali e scientifiche usate per la wine market intelligence.',
    locale: locale as Locale,
    path: '/fonti',
  });
}

const CATEGORY_LABELS: Record<string, string> = {
  ECO: 'Economia e mercato', MKT: 'Marketing e consumatori', LAW: 'Normativa e policy',
  SCI: 'Ricerca scientifica', VIT: 'Viticoltura e agronomia', FITO: 'Difesa fitosanitaria',
  PV: 'Precision viticulture e DSS', RS: 'Remote sensing', CLM: 'Clima, acqua e suolo',
  DATA: 'Dataset e repository', PORT: 'Portali trasversali',
};

export default async function FontiPage() {
  const sources = await getSources();
  const byCategory = new Map<string, typeof sources>();
  for (const s of sources) {
    const arr = byCategory.get(s.category) ?? [];
    arr.push(s);
    byCategory.set(s.category, arr);
  }

  return (
    <main className="section">
      <div className="wrap">
        <h1>Directory delle fonti</h1>
        <p style={{ color: 'var(--muted)' }}>
          {sources.length} fonti verificate, migrate dalla pagina <code>fonti.html</code> del sito legacy.
        </p>
        {sources.length === 0 ? (
          <div className="placeholder"><p>Nessuna fonte caricata: eseguire la migrazione (Fase 6) sullo staging.</p></div>
        ) : (
          [...byCategory.entries()].map(([cat, list]) => (
            <section key={cat} style={{ marginTop: 24 }}>
              <h2>{CATEGORY_LABELS[cat] ?? cat} <span style={{ color: 'var(--muted)', fontSize: 14 }}>({list.length})</span></h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                {list.map((s) => (
                  <a key={s.slug} href={s.url} target="_blank" rel="noopener" style={{ textDecoration: 'none' }}>
                    <div className="placeholder" style={{ height: '100%' }}>
                      <strong style={{ color: 'var(--ink)' }}>{s.name}</strong>
                      <div style={{ color: 'var(--muted)', fontSize: 13, wordBreak: 'break-all' }}>{s.url}</div>
                      {s.description && <p style={{ fontSize: 14 }}>{s.description}</p>}
                    </div>
                  </a>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </main>
  );
}
