'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { ReportSummary } from '@/lib/queries';

/** Lista report con filtro client-side (compatibile con export statico demo). */
export default function ReportsBrowser({ reports, locale }: { reports: ReportSummary[]; locale: string }) {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');

  const categories = useMemo(
    () => [...new Set(reports.map((r) => r.category).filter(Boolean))] as string[],
    [reports],
  );

  const filtered = useMemo(
    () =>
      reports.filter(
        (r) =>
          (!q || r.title.toLowerCase().includes(q.toLowerCase())) &&
          (!category || r.category === category),
      ),
    [reports, q, category],
  );

  return (
    <>
      <div style={{ display: 'flex', gap: 8, margin: '16px 0 24px', flexWrap: 'wrap' }}>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cerca nei titoli…"
          style={{ flex: 1, minWidth: 200, padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}>
          <option value="">Tutte le categorie</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="placeholder"><p>Nessun report corrisponde ai filtri.</p></div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filtered.map((r) => (
            <Link key={r.slug} href={`/${locale}/reports/${r.slug}`} style={{ textDecoration: 'none' }}>
              <div className="placeholder" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
                <div>
                  <strong style={{ color: 'var(--ink)' }}>{r.title}</strong>
                  <div style={{ color: 'var(--muted)', fontSize: 14 }}>
                    {r.date}{r.area ? ` · ${r.area}` : ''}{r.category ? ` · ${r.category}` : ''}
                  </div>
                  {r.summary && <div style={{ fontSize: 14, marginTop: 4 }}>{r.summary.slice(0, 140)}…</div>}
                </div>
                {r.access_level !== 'public' && <span className="badge">{r.access_level}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
