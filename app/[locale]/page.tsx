import Link from 'next/link';

const sections = [
  { href: 'market-data', label: 'Wine Market Data', desc: 'Produzione, consumi, import/export, superfici, prezzi e giacenze per Paese e categoria.' },
  { href: 'reports', label: 'Wine Reports', desc: 'Archivio dei report giornalieri e delle analisi, con livelli di accesso.' },
  { href: 'observatory', label: 'Wine Observatory', desc: 'Confronta Paesi, mercati, denominazioni, categorie e periodi.' },
  { href: 'insights', label: 'Insights', desc: 'Approfondimenti editoriali e interpretazione dei fenomeni di mercato.' },
  { href: 'fonti', label: 'Fonti', desc: 'Directory delle fonti open data e di settore.' },
];

export default function HomePage() {
  return (
    <main>
      <section className="section" style={{ background: 'var(--ink)', color: 'var(--sand)' }}>
        <div className="wrap">
          <span className="badge">Wine Intelligence Platform 2.0</span>
          <h1 style={{ color: 'var(--sand)' }}>
            Il vino, letto <em style={{ color: 'var(--gold)' }}>con i dati.</em>
          </h1>
          <p style={{ maxWidth: 640 }}>
            Piattaforma internazionale di analisi del mercato vitivinicolo: indicatori economici
            e commerciali, report, osservatorio e insights. Evoluzione del progetto Wine Insights.
          </p>
          <p>
            <Link href="/it/reports" style={{ color: 'var(--gold)' }}>Leggi l&apos;ultimo report →</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Aree tematiche</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            {sections.map((s) => (
              <Link key={s.href} href={`/it/${s.href}`} style={{ textDecoration: 'none' }}>
                <div className="placeholder" style={{ height: '100%' }}>
                  <h3 style={{ marginTop: 0 }}>{s.label}</h3>
                  <p>{s.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>In evidenza</h2>
          <div className="placeholder">
            <p>TODO Fase 5: KPI di mercato, ultimi report publicados, grafici ECharts, newsletter signup, CTA registrazione.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
