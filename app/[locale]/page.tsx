import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import NewsletterForm from '@/components/NewsletterForm';
import { getLatestReports } from '@/lib/queries';

export const dynamic = 'force-dynamic';

const sections = [
  { href: 'market-data', label: 'Wine Market Data', desc: 'Produzione, consumi, import/export, superfici, prezzi e giacenze per Paese e categoria.' },
  { href: 'reports', label: 'Wine Reports', desc: 'Archivio dei report giornalieri e delle analisi, con livelli di accesso.' },
  { href: 'observatory', label: 'Wine Observatory', desc: 'Confronta Paesi, mercati, denominazioni, categorie e periodi.' },
  { href: 'insights', label: 'Insights', desc: 'Approfondimenti editoriali e interpretazione dei fenomeni di mercato.' },
  { href: 'fonti', label: 'Fonti', desc: 'Directory delle fonti open data e di settore.' },
];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const latest = await getLatestReports(5);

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
            <Link href={`/${locale}/reports`} style={{ color: 'var(--gold)' }}>Leggi i report →</Link>
            {' · '}
            <Link href={`/${locale}/auth/register`} style={{ color: 'var(--gold)' }}>Registrati gratis</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div style={{ marginBottom: 24 }}><AdSlot position="home_top" /></div>

          <h2>Ultimi report pubblicati</h2>
          {latest.length === 0 ? (
            <div className="placeholder"><p>Ancora nessun report: caricare i contenuti migrati sullo staging (Fase 6).</p></div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {latest.map((r) => (
                <Link key={r.slug} href={`/${locale}/reports/${r.slug}`} style={{ textDecoration: 'none' }}>
                  <div className="placeholder" style={{ height: '100%' }}>
                    <div style={{ color: 'var(--muted)', fontSize: 13 }}>{r.date}{r.area ? ` · ${r.area}` : ''}</div>
                    <strong style={{ color: 'var(--ink)' }}>{r.title}</strong>
                    {r.access_level !== 'public' && <span className="badge" style={{ marginLeft: 8 }}>{r.access_level}</span>}
                  </div>
                </Link>
              ))}
            </div>
          )}

          <h2 style={{ marginTop: 40 }}>Aree tematiche</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            {sections.map((s) => (
              <Link key={s.href} href={`/${locale}/${s.href}`} style={{ textDecoration: 'none' }}>
                <div className="placeholder" style={{ height: '100%' }}>
                  <h3 style={{ marginTop: 0 }}>{s.label}</h3>
                  <p>{s.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          <h2 style={{ marginTop: 40 }}>Newsletter</h2>
          <div className="placeholder">
            <p>Un report al giorno, direttamente nella tua email. Iscrizione separata dalla registrazione, double opt-in.</p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </main>
  );
}
