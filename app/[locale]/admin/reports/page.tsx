import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { setReportStatus } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminReportsPage() {
  const supabase = await createClient();
  const { data: reports } = await supabase
    .from('reports')
    .select('id, slug, title, status, access_level, date')
    .order('date', { ascending: false })
    .limit(200);

  return (
    <main className="section">
      <div className="wrap">
        <h1>Report</h1>
        <p style={{ color: 'var(--muted)' }}>
          {reports?.length ?? 0} report. Pubblicazione/archiviazione tracciata in <code>admin_audit_log</code>.
          Dettaglio: <Link href="/it/reports">/it/reports</Link>.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--paper)' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--line)' }}>
                <th style={{ padding: 10 }}>Slug</th>
                <th style={{ padding: 10 }}>Titolo</th>
                <th style={{ padding: 10 }}>Stato</th>
                <th style={{ padding: 10 }}>Accesso</th>
                <th style={{ padding: 10 }}>Azione</th>
              </tr>
            </thead>
            <tbody>
              {(reports ?? []).map((r: any) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: 10 }}><Link href={`/it/reports/${r.slug}`}>{r.slug}</Link></td>
                  <td style={{ padding: 10 }}>{r.title}</td>
                  <td style={{ padding: 10 }}>{r.status}</td>
                  <td style={{ padding: 10 }}><span className="badge">{r.access_level}</span></td>
                  <td style={{ padding: 10 }}>
                    <form action={setReportStatus} style={{ display: 'flex', gap: 6 }}>
                      <input type="hidden" name="id" value={r.id} />
                      <select name="status" defaultValue={r.status} style={{ padding: 6, borderRadius: 6, border: '1px solid var(--line)' }}>
                        <option value="published">published</option>
                        <option value="draft">draft</option>
                        <option value="archived">archived</option>
                      </select>
                      <button style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid var(--wine)', background: 'var(--wine)', color: '#fff', cursor: 'pointer' }}>
                        Salva
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
