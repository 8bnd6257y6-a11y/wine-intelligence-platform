import ObservatoryCompare from '@/components/ObservatoryCompare';
import AdSlot from '@/components/AdSlot';
import { getIndicators } from '@/lib/queries';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Wine Observatory',
    description: 'Confronta Paesi, mercati, categorie e periodi sul mercato del vino: indicatori economici e volumetrici.',
    locale: locale as Locale,
    path: '/observatory',
  });
}

export default async function ObservatoryPage() {
  const rows = await getIndicators();
  return (
    <main className="section">
      <div className="wrap">
        <h1>Wine Observatory</h1>
        <p style={{ color: 'var(--muted)' }}>
          Confronta fino a 4 indicatori per Paese. I dati arrivano dal server già filtrati secondo il tuo livello di accesso (RLS).
          Predisposto per indici proprietari, modelli previsionali e benchmarking (Fase 6+).
        </p>
        <div style={{ margin: '16px 0 24px' }}><AdSlot position="observatory_sidebar" /></div>
        {rows.length === 0 ? (
          <div className="placeholder"><p>Nessun indicatore: caricare i dati sullo staging (Fase 6).</p></div>
        ) : (
          <ObservatoryCompare rows={rows} />
        )}
      </div>
    </main>
  );
}
