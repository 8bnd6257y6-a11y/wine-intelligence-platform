import { createClient } from '@/lib/supabase/server';
import { toggleAdSlot } from '../actions';

export const dynamic = 'force-dynamic';

export default async function AdminAdsPage() {
  const supabase = await createClient();
  const { data: slots } = await supabase
    .from('ad_slots')
    .select('*')
    .order('position', { ascending: true });

  return (
    <main className="section">
      <div className="wrap">
        <h1>Ads e sponsor</h1>
        <p style={{ color: 'var(--muted)' }}>
          Gli slot attivi vengono mostrati nelle posizioni pubbliche del sito. Attivarli/disattivarli non richiede deploy.
        </p>
        {(!slots || slots.length === 0) ? (
          <div className="placeholder">
            <p>Nessuno slot configurato. Inserirne uno da SQL (tabella <code>ad_slots</code>) o dalla futura UI di creazione.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {slots.map((s: any) => (
              <div key={s.id} className="placeholder" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <div>
                  <strong>{s.name}</strong> · <span style={{ color: 'var(--muted)' }}>{s.position}</span>
                  {s.sponsor_name && <span> · sponsor: {s.sponsor_name}</span>}
                  <div style={{ fontSize: 13, color: s.active ? 'var(--sage)' : 'var(--muted)' }}>
                    {s.active ? 'ATTIVO' : 'disattivo'}
                  </div>
                </div>
                <form action={toggleAdSlot}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="active" value={String(!s.active)} />
                  <button
                    style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid var(--wine)', background: s.active ? 'var(--paper)' : 'var(--wine)', color: s.active ? 'var(--wine)' : '#fff', cursor: 'pointer' }}
                  >
                    {s.active ? 'Disattiva' : 'Attiva'}
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
