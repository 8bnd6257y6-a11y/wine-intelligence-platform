'use client';

import { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import Chart from '@/components/Chart';
import type { IndicatorRow } from '@/lib/queries';

/** Market data con filtri e grafico fully client-side (compatibile export statico demo). */
export default function MarketDataBrowser({ rows }: { rows: IndicatorRow[] }) {
  const series = useMemo(() => {
    const byKey = new Map<string, { label: string; unit: string | null; points: { date: string; value: number }[] }>();
    for (const r of rows) {
      if (r.value == null) continue;
      const e = byKey.get(r.indicator_key) ?? { label: r.label, unit: r.unit, points: [] };
      e.points.push({ date: r.date, value: r.value });
      byKey.set(r.indicator_key, e);
    }
    return [...byKey.entries()]
      .map(([key, v]) => ({ key, label: v.label, unit: v.unit, points: v.points.sort((a, b) => a.date.localeCompare(b.date)) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [rows]);

  const countries = useMemo(() => [...new Set(rows.map((r) => r.country).filter(Boolean))] as string[], [rows]);

  const [key, setKey] = useState<string>('');
  const [country, setCountry] = useState('');

  const filteredRows = useMemo(
    () => rows.filter((r) => !country || r.country === country),
    [rows, country],
  );
  const filteredSeries = useMemo(() => {
    const byKey = new Map<string, { label: string; unit: string | null; points: { date: string; value: number }[] }>();
    for (const r of filteredRows) {
      if (r.value == null) continue;
      const e = byKey.get(r.indicator_key) ?? { label: r.label, unit: r.unit, points: [] };
      e.points.push({ date: r.date, value: r.value });
      byKey.set(r.indicator_key, e);
    }
    return [...byKey.entries()].map(([k, v]) => ({ key: k, label: v.label, unit: v.unit, points: v.points.sort((a, b) => a.date.localeCompare(b.date)) }));
  }, [filteredRows]);

  const selected = filteredSeries.find((s) => s.key === key) ?? filteredSeries[0];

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
    <>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={country} onChange={(e) => { setCountry(e.target.value); setKey(''); }} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--line)' }}>
          <option value="">Tutti i Paesi</option>
          {countries.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={selected?.key ?? ''} onChange={(e) => setKey(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--line)', maxWidth: 420 }}>
          {filteredSeries.map((s) => <option key={s.key} value={s.key}>{s.label.slice(0, 70)}</option>)}
        </select>
      </div>
      {series.length === 0 ? (
        <div className="placeholder"><p>Nessun indicatore disponibile.</p></div>
      ) : option ? (
        <div className="placeholder">
          <h3 style={{ marginTop: 0 }}>{selected!.label} {selected!.unit ? `(${selected!.unit})` : ''}</h3>
          <Chart option={option} height={380} />
        </div>
      ) : null}
    </>
  );
}
