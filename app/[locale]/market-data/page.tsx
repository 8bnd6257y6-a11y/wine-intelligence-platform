import Link from 'next/link';
import type { EChartsOption } from 'echarts';
import Chart from '@/components/Chart';
import AdSlot from '@/components/AdSlot';
import { getIndicators, type IndicatorRow } from '@/lib/queries';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({
    title: 'Wine Market Data',
    description: 'Indicatori economici e commerciali del mercato vitivinicolo: produzione, consumi, import/export, superfici, prezzi, giacenze.',
    locale: locale as Locale,
    path: '/market-data',
  });
}

function aggregate(rows: IndicatorRow[]) {
  const byKey = new Map<string, { label: string; unit: string | null; points: { date: string; value: number }[] }>();
  for (const r of rows) {
    if (r.value == null) continue;
    const entry = byKey.get(r.indicator_key) ?? { label: r.label, unit: r.unit, points: [] };
    entry.points.push({ date: r.date, value: r.value });
    byKey.set(r.indicator_key, entry);
  }
  return [...byKey.entries()].map(([key, v]) => ({
    key,
    label: v.label,
    unit: v.unit,
    points: v.points.sort((a, b) => a.date.localeCompare(b.date)),
  }));
}

export default async function MarketDataPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ key?: string; country?: string }>;
}) {
  const { locale } = await params;
  const { key, country } = await searchParams;
  let rows = await getIndicators();
  if (country) rows = rows.filter((r) => (r.country ?? '').toLowerCase().includes(country.toLowerCase()));
  const series = aggregate(rows);
  const selected = key ? series.find((s) => s.key === key) : series[0];

  const option: EChartsOption | null = selected
    ? {
        tooltip: { trigger: 'axis' },
        grid: { left: 60, right: 24, top: 40, bottom: 40 },
        xAxis: { type: 'category', data: selected.points.map((p) => p.date) },
        yAxis: { type: 'value', name: selected.unit ?? '' },
        series: [
          {
            name: selected.label,
            type: 'line',
            smooth: true,
            data: selected.points.map((p) => p.value),
            itemStyle: { color: '#6E1F2B' },
            areaStyle: { color: 'rgba(110,31,43,0.12)' },
          },
        ],
      }
    : null;

  return (
    <main className="section">
      <div className="wrap">
        <h1>Wine Market Data</h1>
        <p style={{ color: 'var(--muted)' }}>
          {series.length} indicatori tracciati dall&apos;archivio legacy (valori non ancora verificati: <code>verified=false</code>).
          Filtri: <Link href={`/${locale}/market-data`}>tutti</Link>
          {' · '}paese:{' '}
          {[...new Set(rows.map((r) => r.country).filter(Boolean))].slice(0, 12).map((c) => (
            <Link key={c as string} href={`/${locale}/market-data?country=${encodeURIComponent(c as string)}`} style={{ marginRight: 8 }}>{c as string}</Link>
          ))}
        </p>

        <div style={{ margin: '16px 0 24px' }}><AdSlot position="observatory_sidebar" /></div>

        {series.length === 0 ? (
          <div className="placeholder"><p>Nessun indicatore disponibile: caricare i dati sullo staging (Fase 6, seed-db).</p></div>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {series.slice(0, 40).map((s) => (
                <Link
                  key={s.key}
                  href={`/${locale}/market-data?key=${encodeURIComponent(s.key)}${country ? `&country=${encodeURIComponent(country)}` : ''}`}
                  className={selected?.key === s.key ? 'badge' : ''}
                  style={selected?.key === s.key ? undefined : { border: '1px solid var(--line)', borderRadius: 999, padding: '4px 12px', fontSize: 13, background: 'var(--paper)' }}
                >
                  {s.label.slice(0, 48)}
                </Link>
              ))}
            </div>
            {option && (
              <div className="placeholder">
                <h3 style={{ marginTop: 0 }}>{selected!.label} {selected!.unit ? `(${selected!.unit})` : ''}</h3>
                <Chart option={option} height={380} />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
