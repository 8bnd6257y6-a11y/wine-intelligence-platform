import MarketDataBrowser from '@/components/MarketDataBrowser';
import AdSlot from '@/components/AdSlot';
import { getIndicators } from '@/lib/queries';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Wine Market Data',
    description: 'Indicatori economici e commerciali del mercato vitivinicolo: produzione, consumi, import/export, superfici, prezzi, giacenze.',
    locale: locale as Locale,
    path: '/market-data',
  });
}

export default async function MarketDataPage() {
  const rows = await getIndicators();
  return (
    <main className="section">
      <div className="wrap">
        <h1>Wine Market Data</h1>
        <p style={{ color: 'var(--muted)' }}>
          {rows.length} osservazioni tracciate dall&apos;archivio legacy (valori non ancora verificati: <code>verified=false</code>).
        </p>
        <div style={{ margin: '16px 0 24px' }}><AdSlot position="observatory_sidebar" /></div>
        <MarketDataBrowser rows={rows} />
      </div>
    </main>
  );
}
