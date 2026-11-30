'use client';

import { useMemo, useState } from 'react';
import type { EChartsOption } from 'echarts';
import Chart from '@/components/Chart';
import type { IndicatorRow } from '@/lib/queries';

/**
 * Confronto lato client su dati GIÀ filtrati lato server (RLS):
 * l'utente sceglie fino a 4 indicatori e/o un Paese; il grafico confronta le serie.
 */
export default function ObservatoryCompare({ rows }: { rows: IndicatorRow[] }) {
  const keys = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of rows) if (!map.has(r.indicator_key)) map.set(r.indicator_key, r.label);
    return [...map.entries()];
  }, [rows]);

  const countries = useMemo(
    () => [...new Set(rows.map((r) => r.country).filter(Boolean))] as string[],
    [rows],
  );

  const [selected, setSelected] = useState<string[]>([]);
  const [country, setCountry] = useState<string>('');

  const toggle = (key: string) =>
    setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key].slice(-4)));

  const option = useMemo<EChartsOption>(() => {
    const filtered = rows.filter((r) => selected.includes(r.indicator_key) && (!country || r.country === country) && r.value != null);
    const dates = [...new Set(filtered.map((r) => r.date))].sort();
    return {
      tooltip: { trigger: 'axis' },
      legend: { top: 0 },
      grid: { left: 60, right: 24, top: 48, bottom: 40 },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value' },
      series: selected.map((key) => ({
        name: keys.find(([k]) => k === key)?.[1] ?? key,
        type: 'line',
        smooth: true,
        data: dates.map((d) => filtered.find((r) => r.indicator_key === key && r.date === d)?.value ?? null),
      })),
    };
  }, [rows, selected, country, keys]);

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {keys.slice(0, 60).map(([key, label]) => (
          <button
            key={key}
            onClick={() => toggle(key)}
            style={{
              border: '1px solid var(--line)',
              borderRadius: 999,
              padding: '4px 12px',
              fontSize: 13,
              cursor: 'pointer',
              background: selected.includes(key) ? 'var(--wine)' : 'var(--paper)',
              color: selected.includes(key) ? '#fff' : 'var(--body)',
            }}
          >
            {label.slice(0, 44)}
          </button>
        ))}
      </div>
      <select value={country} onChange={(e) => setCountry(e.target.value)} style={{ padding: 8, borderRadius: 8, border: '1px solid var(--line)', marginBottom: 16 }}>
        <option value="">Tutti i Paesi</option>
        {countries.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      {selected.length === 0 ? (
        <p style={{ color: 'var(--muted)' }}>Seleziona fino a 4 indicatori da confrontare.</p>
      ) : (
        <div className="placeholder"><Chart option={option} height={400} /></div>
      )}
    </div>
  );
}
