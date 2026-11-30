import { getReportsPage } from '@/lib/queries';
import ReportsBrowser from '@/components/ReportsBrowser';
import AdSlot from '@/components/AdSlot';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Wine Reports — archivio',
    description: 'Archivio dei report e delle analisi sul mercato del vino: ricerca, filtri per categoria, ordine cronologico.',
    locale: locale as Locale,
    path: '/reports',
  });
}

export default async function ReportsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const reports = await getReportsPage({});

  return (
    <main className="section">
      <div className="wrap">
        <h1>Wine Reports</h1>
        <p style={{ color: 'var(--muted)' }}>
          Archivio dei report pubblicati ({reports.length}). Gli URL <code>YYYY-MM-DD</code> sono compatibili con il sito legacy.
          {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
            <> — <strong>Versione demo</strong>: dati statici migrati dal sito legacy.</>
          )}
        </p>

        <div style={{ marginBottom: 24 }}>
          <AdSlot position="reports_sidebar" />
        </div>

        <ReportsBrowser reports={reports} locale={locale} />
      </div>
    </main>
  );
}
